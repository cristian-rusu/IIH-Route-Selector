export type ApiRuntimeMode = 'local' | 'docker' | 'edge';

export const API_BASE_URL_BY_MODE: Record<Exclude<ApiRuntimeMode, 'edge'>, string> = {
  local: 'http://localhost:4203',
  docker: 'http://edgeappdataservice:4203'
};

export const DEFAULT_EDGE_ROUTE = 'https://127.0.0.1/iih-essentials';

export function resolveApiBaseUrl(mode: ApiRuntimeMode, edgeAddress: string): string {
  if (mode === 'edge') {
    const normalizedAddress = edgeAddress.trim();
    if (!normalizedAddress) {
      return DEFAULT_EDGE_ROUTE;
    }

    if (/^https?:\/\//i.test(normalizedAddress)) {
      return normalizedAddress;
    }

    return `https://${normalizedAddress}/iih-essentials`;
  }

  return API_BASE_URL_BY_MODE[mode];
}
