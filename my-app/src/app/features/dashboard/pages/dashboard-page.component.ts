import { AsyncPipe, DatePipe, isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, PLATFORM_ID } from '@angular/core';
import { catchError, map, of, startWith, Subject, switchMap, tap } from 'rxjs';
import { AppStatusService } from '../../../core/services/app-status.service';
import { DashboardPayload } from '../models/dashboard.model';
import { DashboardDataSourceService } from '../services/dashboard-data-source.service';
import { WidgetHostComponent } from '../components/widget-host.component';

interface DashboardViewModel {
  readonly dashboard: DashboardPayload;
  readonly sourceLabel: string;
  readonly error: string | null;
}

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [AsyncPipe, DatePipe, WidgetHostComponent],
  template: `
    <section class="dashboard-page" aria-labelledby="dashboard-title">
      <header class="dashboard-header">
        <div>
          <h2 id="dashboard-title">Dashboard</h2>
          <p>{{ (vm$ | async)?.dashboard?.description ?? '' }}</p>
        </div>

        <div class="header-meta">
          <span>Source: {{ (vm$ | async)?.sourceLabel }}</span>
          <button type="button" (click)="refresh()">Refresh</button>
        </div>
      </header>

      @if (isBrowser && (vm$ | async); as vm) {
        @if (vm.error) {
          <p class="error-banner" role="alert">{{ vm.error }}</p>
        }

        <div class="time-range" aria-live="polite">
          <strong>Time range:</strong>
          <span>{{ vm.dashboard.timeRange.from | date: 'HH:mm' }} - {{ vm.dashboard.timeRange.to | date: 'HH:mm' }}</span>
        </div>

        <section
          class="widget-grid"
          aria-label="Dashboard widgets"
        >
          @for (widget of vm.dashboard.widgets; track widget.id) {
            <article class="widget-tile">
              <app-widget-host [widget]="widget" />
            </article>
          }
        </section>
      } @else {
        <p class="loading-banner" aria-live="polite">Loading dashboard widgets...</p>
      }
    </section>
  `,
  styles: `
    .dashboard-page {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
      border: 1px solid rgb(148 163 184 / 20%);
      border-radius: 0.95rem;
      padding: 0.9rem 1rem;
      background: linear-gradient(150deg, rgb(15 23 42 / 72%), rgb(30 41 59 / 56%));
    }

    h2 {
      margin: 0;
      color: #f8fafc;
    }

    p {
      margin: 0.2rem 0 0;
      color: #a5b4c9;
    }

    .header-meta {
      display: flex;
      align-items: center;
      gap: 0.8rem;
      color: #d4deea;
      font-size: 0.85rem;
    }

    button {
      border-radius: 0.6rem;
      border: 1px solid rgb(125 211 252 / 45%);
      background: linear-gradient(135deg, rgb(14 116 144 / 70%), rgb(30 64 175 / 70%));
      color: #e0f2fe;
      padding: 0.42rem 0.78rem;
      cursor: pointer;
      font-weight: 600;
    }

    .time-range {
      font-size: 0.83rem;
      color: #d4deea;
      display: flex;
      gap: 0.4rem;
      align-items: center;
    }

    .widget-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      grid-auto-rows: 640px;
      gap: 1rem;
      align-items: stretch;
      align-content: start;
      max-height: calc(100dvh - 230px);
      overflow-y: auto;
      overflow-x: hidden;
      padding-right: 0.2rem;
    }

    .widget-tile {
      min-width: 0;
      min-height: 640px;
      display: flex;
      overflow: hidden;
    }

    .error-banner {
      margin: 0;
      padding: 0.5rem 0.75rem;
      border-radius: 0.6rem;
      background: rgb(220 38 38 / 20%);
      border: 1px solid rgb(248 113 113 / 45%);
      color: #fecaca;
    }

    .loading-banner {
      margin: 0;
      padding: 0.5rem 0.75rem;
      border-radius: 0.6rem;
      background: rgb(14 116 144 / 20%);
      border: 1px solid rgb(56 189 248 / 45%);
      color: #bae6fd;
      font-size: 0.84rem;
    }

    @media (max-width: 900px) {
      .widget-grid {
        grid-template-columns: 1fr;
        grid-auto-rows: 640px;
        max-height: none;
        overflow: visible;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardPageComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly dashboardDataSource = inject(DashboardDataSourceService);
  private readonly appStatusService = inject(AppStatusService);
  private readonly refreshTrigger = new Subject<void>();
  readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly vm$ = this.refreshTrigger.pipe(
    startWith(void 0),
    switchMap(() =>
      this.dashboardDataSource.loadDashboard().pipe(
        tap(() => this.appStatusService.markHealthy('Dashboard synchronized successfully.')),
        map((dashboard) => ({
          dashboard,
          sourceLabel: this.dashboardDataSource.getSourceLabel(),
          error: null
        } as DashboardViewModel)),
        catchError((error: unknown) => {
          const message = error instanceof Error ? error.message : 'Failed to load dashboard.';
          return of({
            dashboard: this.createEmptyDashboard(),
            sourceLabel: this.dashboardDataSource.getSourceLabel(),
            error: message
          } as DashboardViewModel);
        })
      )
    )
  );

  refresh(): void {
    this.refreshTrigger.next();
  }

  private createEmptyDashboard(): DashboardPayload {
    const now = new Date().toISOString();
    return {
      dashboardId: 'empty',
      title: 'Unavailable',
      description: 'No dashboard data is currently available.',
      generatedAt: now,
      timeRange: { from: now, to: now },
      layout: { columns: 12, rowHeight: 120 },
      widgets: []
    };
  }
}
