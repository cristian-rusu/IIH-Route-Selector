import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { DashboardPayload } from '../models/dashboard.model';
import { RuntimeSettingsService } from '../../../core/services/runtime-settings.service';
import { ApiDashboardLoaderService } from './api-dashboard-loader.service';
import { StaticDashboardLoaderService } from './static-dashboard-loader.service';

@Injectable({ providedIn: 'root' })
export class DashboardDataSourceService {
  private readonly runtimeSettings = inject(RuntimeSettingsService);
  private readonly apiLoader = inject(ApiDashboardLoaderService);
  private readonly staticLoader = inject(StaticDashboardLoaderService);

  loadDashboard(): Observable<DashboardPayload> {
    return this.runtimeSettings.useApiDashboard() ? this.apiLoader.loadDashboard() : this.staticLoader.loadDashboard();
  }

  getSourceLabel(): string {
    return this.runtimeSettings.useApiDashboard() ? this.apiLoader.sourceLabel : this.staticLoader.sourceLabel;
  }
}
