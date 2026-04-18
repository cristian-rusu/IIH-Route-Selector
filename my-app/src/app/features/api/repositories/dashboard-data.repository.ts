import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { AdaptersApiService } from '../adapters/adapters-api.service';
import { AdapterSummary } from '../models/adapter.model';

export interface DashboardAdapterStats {
  readonly total: number;
  readonly locked: number;
  readonly unlocked: number;
  readonly adapters: readonly AdapterSummary[];
}

@Injectable({ providedIn: 'root' })
export class DashboardDataRepository {
  private readonly adaptersApiService = inject(AdaptersApiService);

  getAdapterStats(): Observable<DashboardAdapterStats> {
    return this.adaptersApiService.getAdapters().pipe(
      map((adapters) => {
        const locked = adapters.filter((adapter) => adapter.locked).length;
        return {
          total: adapters.length,
          locked,
          unlocked: adapters.length - locked,
          adapters
        };
      })
    );
  }
}
