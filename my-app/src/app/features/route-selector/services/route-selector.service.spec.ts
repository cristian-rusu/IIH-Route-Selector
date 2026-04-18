import { RouteSelectorService } from './route-selector.service';
import { RouteDefinition } from '../models/route-selector.model';

describe('RouteSelectorService', () => {
  let service: RouteSelectorService;

  beforeEach(() => {
    service = new RouteSelectorService();
  });

  it('returns NONE when no context is loaded', () => {
    expect(service.selectRoute('show active alarms')).toBe('NONE');
  });

  it('prefers anchor non-deprecated route over legacy one', () => {
    const routes: RouteDefinition[] = [
      {
        method: 'GET',
        path: '/AssetService/Assets/{assetId}/children',
        tag: 'Assets',
        deprecated: true,
        summary: 'Get children from legacy asset service'
      },
      {
        method: 'GET',
        path: '/DataService/anchor/v1/asset/{assetId}/children',
        tag: 'Anchor Assets',
        deprecated: false,
        summary: 'Get children of an asset'
      }
    ];

    service.setContext(routes, { assetId: 'a-100' });
    expect(service.selectRoute('show children of an asset')).toBe('GET /DataService/anchor/v1/asset/a-100/children');
  });

  it('keeps unresolved placeholders unchanged', () => {
    const routes: RouteDefinition[] = [
      {
        method: 'GET',
        path: '/DataService/anchor/v1/asset/{assetId}/children',
        tag: 'Anchor Assets',
        deprecated: false,
        summary: 'Get children of an asset'
      }
    ];

    service.setContext(routes, {});
    expect(service.selectRoute('show children of an asset')).toBe('GET /DataService/anchor/v1/asset/{assetId}/children');
  });

  it('maps create intent to POST route', () => {
    const routes: RouteDefinition[] = [
      {
        method: 'GET',
        path: '/DataService/Adapters',
        tag: 'Adapters',
        deprecated: false,
        summary: 'List adapters'
      },
      {
        method: 'POST',
        path: '/DataService/Adapters',
        tag: 'Adapters',
        deprecated: false,
        summary: 'Create adapter'
      }
    ];

    service.setContext(routes, {});
    expect(service.selectRoute('create a new adapter')).toBe('POST /DataService/Adapters');
  });
});
