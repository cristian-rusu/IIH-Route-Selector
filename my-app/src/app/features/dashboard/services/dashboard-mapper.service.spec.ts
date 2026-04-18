import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { DashboardMapperService } from './dashboard-mapper.service';
import { DashboardPayloadDto } from '../models/dashboard-payload.dto';

describe('DashboardMapperService', () => {
  let service: DashboardMapperService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()]
    });
    service = TestBed.inject(DashboardMapperService);
  });

  it('maps dashboard payload dto to view model', () => {
    const dto: DashboardPayloadDto = {
      dashboardId: 'demo',
      title: 'Demo Dashboard',
      description: 'Mapper test',
      generatedAt: '2026-04-18T11:00:00Z',
      timeRange: {
        from: '2026-04-18T10:00:00Z',
        to: '2026-04-18T11:00:00Z'
      },
      layout: { columns: 12, rowHeight: 120 },
      widgets: []
    };

    const result = service.mapDto(dto);

    expect(result.dashboardId).toBe('demo');
    expect(result.timeRange.to).toBe('2026-04-18T11:00:00Z');
    expect(result.layout.columns).toBe(12);
  });
});
