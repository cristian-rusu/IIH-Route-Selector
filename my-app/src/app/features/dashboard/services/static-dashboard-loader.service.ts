import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { DashboardDataLoader } from './dashboard-data-loader';
import { DashboardPayload } from '../models/dashboard.model';
import { DashboardMapperService } from './dashboard-mapper.service';
import { DASHBOARD_STATIC_PAYLOAD_DTO } from '../models/dashboard-static-payload';

@Injectable({ providedIn: 'root' })
export class StaticDashboardLoaderService implements DashboardDataLoader {
  private readonly mapper = inject(DashboardMapperService);
  readonly sourceLabel = 'Static payload';

  loadDashboard(): Observable<DashboardPayload> {
    return of(this.mapper.mapDto(DASHBOARD_STATIC_PAYLOAD_DTO));
  }
}
