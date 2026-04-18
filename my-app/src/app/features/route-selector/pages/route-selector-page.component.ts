import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouteDefinition, VariablesDictionary } from '../models/route-selector.model';
import { RouteSelectorService } from '../services/route-selector.service';

@Component({
  selector: 'app-route-selector-page',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="route-selector" aria-labelledby="route-selector-title">
      <header>
        <h2 id="route-selector-title">IIH Deterministic Route Selector</h2>
        <p>
          Load ROUTES_JSON and VARIABLES_JSON once, then evaluate each USER_REQUEST to return exactly one line:
          METHOD /path or NONE.
        </p>
      </header>

      <form class="context-form" [formGroup]="contextForm" (ngSubmit)="loadContext()" novalidate>
        <label>
          ROUTES_JSON
          <textarea formControlName="routesJson" rows="12" spellcheck="false"></textarea>
        </label>

        <label>
          VARIABLES_JSON
          <textarea formControlName="variablesJson" rows="8" spellcheck="false"></textarea>
        </label>

        <button type="submit" [disabled]="contextForm.invalid">Load Context</button>
      </form>

      <section class="status" aria-live="polite">
        <span [class.ok]="contextReady()" [class.warn]="!contextReady()">
          {{ contextReady() ? 'Context loaded' : 'Context not loaded' }}
        </span>
        <span>{{ contextDetails() }}</span>
      </section>

      <form class="request-form" [formGroup]="requestForm" (ngSubmit)="evaluateRequest()" novalidate>
        <label>
          USER_REQUEST
          <textarea formControlName="userRequest" rows="4" spellcheck="false"></textarea>
        </label>

        <button type="submit" [disabled]="requestForm.invalid || !contextReady()">Select Route</button>
      </form>

      <section class="result" aria-live="polite" aria-atomic="true">
        <h3>Output</h3>
        <pre>{{ output() }}</pre>
      </section>
    </section>
  `,
  styles: `
    .route-selector {
      display: grid;
      gap: 1rem;
      max-width: 980px;
    }

    h2 {
      margin: 0;
      color: #f8fafc;
      font-size: 1.3rem;
    }

    p {
      margin: 0.35rem 0 0;
      color: #a5b4c9;
      line-height: 1.35;
    }

    .context-form,
    .request-form {
      display: grid;
      gap: 0.8rem;
      border: 1px solid rgb(148 163 184 / 25%);
      border-radius: 0.9rem;
      padding: 1rem;
      background: rgb(15 23 42 / 55%);
    }

    label {
      display: grid;
      gap: 0.35rem;
      color: #dbe6f5;
      font-size: 0.85rem;
    }

    textarea {
      border: 1px solid rgb(148 163 184 / 30%);
      border-radius: 0.6rem;
      background: #0b1220;
      color: #e2e8f0;
      padding: 0.6rem;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;
      resize: vertical;
    }

    button {
      justify-self: start;
      border-radius: 0.6rem;
      border: 1px solid rgb(56 189 248 / 40%);
      background: #0f766e;
      color: #ecfeff;
      padding: 0.45rem 0.95rem;
      cursor: pointer;
      font-weight: 600;
    }

    button:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }

    .status {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem 1rem;
      color: #93c5fd;
      font-size: 0.85rem;
      align-items: center;
    }

    .ok {
      color: #22c55e;
      font-weight: 600;
    }

    .warn {
      color: #f59e0b;
      font-weight: 600;
    }

    .result {
      border: 1px solid rgb(148 163 184 / 25%);
      border-radius: 0.9rem;
      padding: 1rem;
      background: rgb(15 23 42 / 45%);
    }

    .result h3 {
      margin: 0 0 0.5rem;
      color: #e2e8f0;
      font-size: 0.95rem;
    }

    .result pre {
      margin: 0;
      padding: 0.65rem;
      border-radius: 0.5rem;
      background: #020617;
      color: #7dd3fc;
      min-height: 2.2rem;
      white-space: pre-wrap;
      word-break: break-word;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RouteSelectorPageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly routeSelector = inject(RouteSelectorService);

  readonly contextForm = this.formBuilder.nonNullable.group({
    routesJson: ['', [Validators.required]],
    variablesJson: ['', [Validators.required]]
  });

  readonly requestForm = this.formBuilder.nonNullable.group({
    userRequest: ['', [Validators.required]]
  });

  readonly output = signal<string>('NONE');
  readonly contextReady = signal<boolean>(false);
  readonly contextDetails = computed(() =>
    this.contextReady() ? `${this.routeSelector.routes().length} routes loaded.` : 'Load valid JSON context before evaluating requests.'
  );

  loadContext(): void {
    const routesRaw = this.contextForm.controls.routesJson.value;
    const variablesRaw = this.contextForm.controls.variablesJson.value;

    try {
      const parsedRoutes = JSON.parse(routesRaw) as unknown;
      const parsedVariables = JSON.parse(variablesRaw) as unknown;

      const routes = this.validateRoutes(parsedRoutes);
      const variables = this.validateVariables(parsedVariables);

      this.routeSelector.setContext(routes, variables);
      this.contextReady.set(true);
      this.output.set('NONE');
    } catch {
      this.contextReady.set(false);
      this.output.set('NONE');
    }
  }

  evaluateRequest(): void {
    if (!this.contextReady()) {
      this.output.set('NONE');
      return;
    }

    const request = this.requestForm.controls.userRequest.value;
    this.output.set(this.routeSelector.selectRoute(request));
  }

  private validateRoutes(value: unknown): RouteDefinition[] {
    if (!Array.isArray(value)) {
      throw new Error('ROUTES_JSON must be an array.');
    }

    const methods = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']);
    return value.map((entry) => {
      if (entry === null || typeof entry !== 'object') {
        throw new Error('Route entries must be objects.');
      }

      const route = entry as Record<string, unknown>;
      if (typeof route['method'] !== 'string' || !methods.has(route['method'].toUpperCase())) {
        throw new Error('Route method is invalid.');
      }

      if (typeof route['path'] !== 'string' || !route['path'].startsWith('/')) {
        throw new Error('Route path is invalid.');
      }

      return {
        method: route['method'].toUpperCase() as RouteDefinition['method'],
        path: route['path'],
        tag: typeof route['tag'] === 'string' ? route['tag'] : '',
        deprecated: Boolean(route['deprecated']),
        summary: typeof route['summary'] === 'string' ? route['summary'] : ''
      };
    });
  }

  private validateVariables(value: unknown): VariablesDictionary {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error('VARIABLES_JSON must be an object.');
    }

    return value as VariablesDictionary;
  }
}
