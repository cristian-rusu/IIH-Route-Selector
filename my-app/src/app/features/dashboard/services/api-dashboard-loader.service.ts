import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { DashboardDataLoader } from './dashboard-data-loader';
import { DashboardPayload } from '../models/dashboard.model';
import { DashboardDataRepository } from '../../api/repositories/dashboard-data.repository';

@Injectable({ providedIn: 'root' })
export class ApiDashboardLoaderService implements DashboardDataLoader {
  private readonly repository = inject(DashboardDataRepository);
  readonly sourceLabel = 'IIH API';

  loadDashboard(): Observable<DashboardPayload> {
    return this.repository.getAdapterStats().pipe(
      map((stats) => {
        const now = new Date();
        const from = new Date(now.getTime() - 60 * 60 * 1000);

        return {
          dashboardId: 'adapter-overview-live',
          title: 'Adapter Overview (Live)',
          description: 'Dashboard generated from /DataService/Adapters API.',
          generatedAt: now.toISOString(),
          timeRange: {
            from: from.toISOString(),
            to: now.toISOString()
          },
          layout: {
            columns: 12,
            rowHeight: 120
          },
          widgets: [
            {
              id: 'adapter-lock-distribution',
              type: 'bar',
              title: 'Adapter Lock Distribution',
              subtitle: 'Counts by lock state',
              layout: { col: 0, row: 0, colSpan: 7, rowSpan: 2 },
              options: {
                xAxisLabel: 'State',
                yAxisLabel: 'Adapters',
                showLegend: false,
                stacked: false,
                unit: 'count',
                minY: 0,
                maxY: Math.max(stats.total, 1)
              },
              data: {
                categories: ['Unlocked', 'Locked'],
                series: [
                  {
                    name: 'Adapters',
                    values: [stats.unlocked, stats.locked]
                  }
                ]
              }
            },
            {
              id: 'adapter-availability-gauge',
              type: 'gauge',
              title: 'Unlocked Adapter Ratio',
              subtitle: 'Target is 80% unlocked',
              layout: { col: 7, row: 0, colSpan: 5, rowSpan: 2 },
              options: {
                unit: '%',
                min: 0,
                max: 100,
                thresholds: [
                  { label: 'Low', value: 40 },
                  { label: 'Stable', value: 70 },
                  { label: 'Target', value: 100 }
                ]
              },
              data: {
                value: stats.total === 0 ? 0 : Math.round((stats.unlocked / stats.total) * 100),
                target: 80
              }
            },
            {
              id: 'adapter-trend',
              type: 'line',
              title: 'Adapter Snapshot Trend',
              subtitle: 'Synthetic trend aligned with latest API response',
              layout: { col: 0, row: 2, colSpan: 12, rowSpan: 2 },
              options: {
                xAxisLabel: 'Sample',
                yAxisLabel: 'Adapters',
                showLegend: true,
                stacked: false,
                unit: 'count',
                minY: 0,
                maxY: Math.max(stats.total + 2, 5)
              },
              data: {
                labels: ['-50m', '-40m', '-30m', '-20m', '-10m', 'now'],
                series: [
                  {
                    name: 'Total',
                    values: [
                      Math.max(stats.total - 2, 0),
                      Math.max(stats.total - 1, 0),
                      stats.total,
                      stats.total,
                      stats.total,
                      stats.total
                    ]
                  },
                  {
                    name: 'Unlocked',
                    values: [
                      Math.max(stats.unlocked - 2, 0),
                      Math.max(stats.unlocked - 1, 0),
                      stats.unlocked,
                      stats.unlocked,
                      stats.unlocked,
                      stats.unlocked
                    ]
                  }
                ]
              }
            }
          ]
        };
      })
    );
  }
}
