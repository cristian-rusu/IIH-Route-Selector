import { Injectable, signal } from '@angular/core';
import { RouteDefinition, VariablesDictionary } from '../models/route-selector.model';

interface ScoredRoute {
  route: RouteDefinition;
  index: number;
  score: number;
  keywordHits: number;
  exactVerbMatch: boolean;
  isAnchor: boolean;
  isLegacy: boolean;
  specificity: number;
}

@Injectable({ providedIn: 'root' })
export class RouteSelectorService {
  readonly routes = signal<RouteDefinition[]>([]);
  readonly variables = signal<VariablesDictionary>({});

  setContext(routes: RouteDefinition[], variables: VariablesDictionary): void {
    this.routes.set(routes);
    this.variables.set(variables);
  }

  selectRoute(userRequest: string): string {
    const normalizedRequest = userRequest.trim();
    if (!normalizedRequest || this.routes().length === 0) {
      return 'NONE';
    }

    const verbIntent = this.inferHttpVerb(normalizedRequest);
    const explicitLegacy = this.hasAny(normalizedRequest, ['legacy', 'old api', 'v1 asset service', 'asset service v1']);
    const disambiguation = this.detectDisambiguationIntent(normalizedRequest);

    const scored = this.routes().map((route, index) =>
      this.scoreRoute(route, index, normalizedRequest, verbIntent, explicitLegacy, disambiguation)
    );

    const viable = scored
      .filter((candidate) => candidate.score >= 20)
      .sort((left, right) => this.compareCandidates(left, right));

    if (viable.length === 0) {
      return 'NONE';
    }

    const selected = viable[0];
    const resolvedPath = this.resolvePlaceholders(selected.route.path, normalizedRequest, this.variables());
    return `${selected.route.method} ${resolvedPath}`;
  }

  private compareCandidates(left: ScoredRoute, right: ScoredRoute): number {
    if (right.score !== left.score) {
      return right.score - left.score;
    }

    if (left.route.deprecated !== right.route.deprecated) {
      return left.route.deprecated ? 1 : -1;
    }

    if (left.isAnchor !== right.isAnchor) {
      return left.isAnchor ? -1 : 1;
    }

    if (left.specificity !== right.specificity) {
      return right.specificity - left.specificity;
    }

    if (left.exactVerbMatch !== right.exactVerbMatch) {
      return left.exactVerbMatch ? -1 : 1;
    }

    if (left.keywordHits !== right.keywordHits) {
      return right.keywordHits - left.keywordHits;
    }

    return left.index - right.index;
  }

  private scoreRoute(
    route: RouteDefinition,
    index: number,
    userRequest: string,
    verbIntent: RouteDefinition['method'] | null,
    explicitLegacy: boolean,
    disambiguation: string | null
  ): ScoredRoute {
    const routeText = `${route.path} ${route.tag} ${route.summary}`.toLowerCase();
    const isAnchor = route.path.toLowerCase().includes('/dataservice/anchor/v1/');
    const isLegacy = route.path.toLowerCase().includes('/assetservice/');
    const specificity = route.path.split('/').filter((segment) => segment.length > 0).length;

    let score = 0;

    const exactVerbMatch = verbIntent !== null && verbIntent === route.method;
    if (verbIntent === null) {
      score += 5;
    } else if (exactVerbMatch) {
      score += 22;
    } else {
      score -= 16;
    }

    if (route.deprecated) {
      score -= explicitLegacy ? 2 : 20;
    } else {
      score += 18;
    }

    if (isAnchor) {
      score += 14;
    }

    if (isLegacy) {
      score += explicitLegacy ? 14 : -20;
    }

    const keywordHits = this.countKeywordHits(userRequest, routeText);
    score += keywordHits * 4;
    score += Math.min(specificity, 12);

    score += this.applyDisambiguationScore(disambiguation, routeText);
    score += this.applyAnchorDomainPreference(userRequest, route.path.toLowerCase());

    return {
      route,
      index,
      score,
      keywordHits,
      exactVerbMatch,
      isAnchor,
      isLegacy,
      specificity
    };
  }

  private applyAnchorDomainPreference(request: string, path: string): number {
    const domainConcepts = ['asset', 'aspect', 'attribute', 'relation', 'reference', 'view', 'entity'];

    for (const concept of domainConcepts) {
      if (request.toLowerCase().includes(concept)) {
        if (path.includes(`/dataservice/anchor/v1/${concept}`)) {
          return 20;
        }

        if (path.includes(`/dataservice/${concept}`) || path.includes('/assetservice/')) {
          return -8;
        }
      }
    }

    return 0;
  }

  private applyDisambiguationScore(intent: string | null, routeText: string): number {
    if (intent === null) {
      return 0;
    }

    const byIntent: Record<string, string[]> = {
      alarm_history: ['alarmstorage'],
      alarm_current: ['alarms', 'alarmchannels'],
      browse_adapter: ['adapters', 'browse'],
      discover_devices: ['adapterdiscovery'],
      bulk: ['/bulk/'],
      asset_tree: ['/assets/tree', 'anchor views', '/anchor/v1/view'],
      asset_children: ['/assets/{', '/children'],
      asset_descendants: ['/assets/{', '/decendants', '/descendants'],
      asset_breadcrumb: ['/assets/{', '/breadcrumb'],
      total_mapped_to_source: ['totalnumbermappedtosource'],
      validate_rule: ['validaterule'],
      execute_rule: ['executerule'],
      disk_size: ['/size'],
      push_external: ['datadestination', 'datasync', 'destinationhierarchy', 'mqtt']
    };

    const expectedNeedles = byIntent[intent] ?? [];
    if (expectedNeedles.length === 0) {
      return 0;
    }

    const hasMatch = expectedNeedles.some((needle) => routeText.includes(needle));
    return hasMatch ? 40 : -28;
  }

  private detectDisambiguationIntent(request: string): string | null {
    const normalized = request.toLowerCase();

    if (this.hasAny(normalized, ['alarm history', 'past alarms', 'stored alarms'])) {
      return 'alarm_history';
    }

    if (this.hasAny(normalized, ['active alarms', 'current alarms', 'live alarms'])) {
      return 'alarm_current';
    }

    if (this.hasAny(normalized, ['browse tags', 'explore adapter', 'browse plc'])) {
      return 'browse_adapter';
    }

    if (this.hasAny(normalized, ['discover devices', 'discover network'])) {
      return 'discover_devices';
    }

    if (this.hasAny(normalized, ['bulk', 'many', 'batch', 'in one call'])) {
      return 'bulk';
    }

    if (this.hasAny(normalized, ['asset tree', 'whole hierarchy'])) {
      return 'asset_tree';
    }

    if (this.hasAny(normalized, ['children of an asset', 'direct children'])) {
      return 'asset_children';
    }

    if (this.hasAny(normalized, ['descendants', 'subtree'])) {
      return 'asset_descendants';
    }

    if (this.hasAny(normalized, ['breadcrumb', 'path to root'])) {
      return 'asset_breadcrumb';
    }

    if (this.hasAny(normalized, ['mapped to source', 'total mapped to source'])) {
      return 'total_mapped_to_source';
    }

    if (this.hasAny(normalized, ['validate a rule', 'validate rule'])) {
      return 'validate_rule';
    }

    if (this.hasAny(normalized, ['execute a rule', 'run a rule', 'execute rule'])) {
      return 'execute_rule';
    }

    if (this.hasAny(normalized, ['disk space used'])) {
      return 'disk_size';
    }

    if (this.hasAny(normalized, ['push to mqtt', 'external sink', 'push to external'])) {
      return 'push_external';
    }

    return null;
  }

  private inferHttpVerb(request: string): RouteDefinition['method'] | null {
    const normalized = request.toLowerCase();

    if (this.hasAny(normalized, ['create', 'add', 'register', 'configure new'])) {
      return 'POST';
    }

    if (this.hasAny(normalized, ['update', 'modify', 'edit', 'rename', 'change'])) {
      return 'PUT';
    }

    if (this.hasAny(normalized, ['delete', 'remove', 'drop'])) {
      return 'DELETE';
    }

    if (this.hasAny(normalized, ['read', 'show', 'list', 'get', 'view', 'display'])) {
      return 'GET';
    }

    if (this.hasAny(normalized, ['browse', 'discover', 'validate', 'execute'])) {
      return null;
    }

    return null;
  }

  private countKeywordHits(request: string, routeText: string): number {
    const stopWords = new Set(['the', 'and', 'for', 'with', 'from', 'into', 'this', 'that', 'what', 'how', 'show', 'get']);
    const tokens = request
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((token) => token.length > 2 && !stopWords.has(token));

    return tokens.reduce((hits, token) => (routeText.includes(token) ? hits + 1 : hits), 0);
  }

  private resolvePlaceholders(path: string, request: string, variables: VariablesDictionary): string {
    const flatVariables = this.flattenVariables(variables);
    const requestDomainNouns = ['asset', 'variable', 'adapter', 'aspect', 'attribute', 'relation', 'reference', 'entity', 'view']
      .filter((noun) => request.toLowerCase().includes(noun));

    return path.replace(/\{([^}]+)\}/g, (_fullMatch, placeholder: string) => {
      const normalizedPlaceholder = this.normalizeKey(placeholder);
      const candidates = Object.entries(flatVariables).filter(([key]) => this.normalizeKey(key) === normalizedPlaceholder);

      if (candidates.length === 0) {
        return `{${placeholder}}`;
      }

      if (candidates.length === 1) {
        return encodeURIComponent(candidates[0][1]);
      }

      const best = candidates
        .map(([key, value]) => {
          const normalizedKey = key.toLowerCase();
          const nounScore = requestDomainNouns.reduce((score, noun) => (normalizedKey.includes(noun) ? score + 1 : score), 0);
          return { key, value, nounScore };
        })
        .sort((left, right) => {
          if (right.nounScore !== left.nounScore) {
            return right.nounScore - left.nounScore;
          }

          return left.key.localeCompare(right.key);
        })[0];

      return encodeURIComponent(best.value);
    });
  }

  private flattenVariables(value: unknown, keyPrefix = '', output: Record<string, string> = {}): Record<string, string> {
    if (value === null || value === undefined) {
      return output;
    }

    if (typeof value !== 'object') {
      if (keyPrefix) {
        output[keyPrefix] = String(value);
      }
      return output;
    }

    if (Array.isArray(value)) {
      value.forEach((item, index) => {
        const key = keyPrefix ? `${keyPrefix}${index}` : String(index);
        this.flattenVariables(item, key, output);
      });
      return output;
    }

    for (const [key, nestedValue] of Object.entries(value as Record<string, unknown>)) {
      this.flattenVariables(nestedValue, key, output);
    }

    return output;
  }

  private hasAny(text: string, needles: string[]): boolean {
    return needles.some((needle) => text.includes(needle));
  }

  private normalizeKey(value: string): string {
    return value.toLowerCase().replace(/[^a-z0-9]/g, '');
  }
}
