export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RouteDefinition {
  method: HttpMethod;
  path: string;
  tag: string;
  deprecated: boolean;
  summary: string;
}

export type VariablesDictionary = Record<string, unknown>;
