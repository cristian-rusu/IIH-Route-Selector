import { Injectable } from '@angular/core';
import { DashboardPayloadDto } from '../models/dashboard-payload.dto';
import { DashboardPayload } from '../models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardMapperService {
  mapDto(dto: DashboardPayloadDto): DashboardPayload {
    return {
      dashboardId: dto.dashboardId,
      title: dto.title,
      description: dto.description,
      generatedAt: dto.generatedAt,
      timeRange: dto.timeRange,
      layout: dto.layout,
      widgets: dto.widgets
    };
  }
}
