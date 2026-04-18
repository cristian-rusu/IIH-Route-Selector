import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { WidgetCardComponent } from '../../../shared/components/widget-card.component';
import { IntervalHoverMetric, LineWidget } from '../models/dashboard.model';

interface LineSeriesSummary {
  readonly min: number;
  readonly max: number;
  readonly avg: number;
  readonly latest: number;
  readonly delta: number;
  readonly sampleCount: number;
}

interface HoverPointState {
  readonly x: number;
  readonly y: number;
  readonly interval: string;
  readonly seriesName: string;
  readonly value: number;
  readonly rangeUsage: number;
  readonly details: readonly IntervalHoverMetric[];
}

interface AxisTick {
  readonly value: number;
  readonly y: number;
}

interface AxisLabel {
  readonly x: number;
  readonly label: string;
}

@Component({
  selector: 'app-line-widget',
  standalone: true,
  imports: [WidgetCardComponent],
  template: `
    <app-widget-card [title]="widget().title" [subtitle]="widget().subtitle" [meta]="widget().options.unit">
      <div class="chart-shell">
        <svg viewBox="0 0 320 170" role="img" [attr.aria-label]="widget().title">
          @for (tick of yAxisTicks(); track tick.value) {
            <line x1="30" [attr.y1]="tick.y" x2="300" [attr.y2]="tick.y" class="tick-line" />
            <text x="26" [attr.y]="tick.y + 3" [attr.class]="'tick-label ' + valueClass(tick.value)">{{ formatValue(tick.value) }}</text>
          }

          <line x1="30" y1="10" x2="30" y2="145" class="axis" />
          <line x1="30" y1="145" x2="300" y2="145" class="axis" />

          @for (label of xAxisTickLabels(); track label.label + label.x) {
            <text [attr.x]="label.x" y="160" class="tick-label tick-label--x">{{ label.label }}</text>
          }

          @for (series of widget().data.series; track series.name; let seriesIndex = $index) {
            <polyline
              [attr.points]="buildSeriesPoints(series.values)"
              [attr.stroke]="palette[seriesIndex % palette.length]"
              class="trend-line"
            >
              <title>
                {{ series.name }} trend | {{ widget().options.xAxisLabel }} vs {{ widget().options.yAxisLabel }} |
                Avg: {{ formatValue(seriesSummaries()[seriesIndex].avg) }} {{ widget().options.unit }} | Min:
                {{ formatValue(seriesSummaries()[seriesIndex].min) }} {{ widget().options.unit }} | Max:
                {{ formatValue(seriesSummaries()[seriesIndex].max) }} {{ widget().options.unit }} | Latest:
                {{ formatValue(seriesSummaries()[seriesIndex].latest) }} {{ widget().options.unit }} | Delta:
                {{ formatValue(seriesSummaries()[seriesIndex].delta) }} {{ widget().options.unit }} | Samples:
                {{ seriesSummaries()[seriesIndex].sampleCount }}
              </title>
            </polyline>

            @for (value of series.values; track $index; let valueIndex = $index) {
              <circle
                [attr.cx]="buildPoint(value, valueIndex, series.values.length).x"
                [attr.cy]="buildPoint(value, valueIndex, series.values.length).y"
                [attr.fill]="valueColor(value)"
                r="3"
                class="point"
                (mouseenter)="showPointTooltip($event, series.name, value, valueIndex)"
                (mousemove)="showPointTooltip($event, series.name, value, valueIndex)"
                (mouseleave)="hidePointTooltip()"
              >
                <title>
                  {{ series.name }} | {{ widget().options.xAxisLabel }}: {{ widget().data.labels[valueIndex] }} |
                  {{ widget().options.yAxisLabel }}: {{ formatValue(value) }} {{ widget().options.unit }} | Position:
                  {{ valueIndex + 1 }}/{{ series.values.length }} | Range usage: {{ formatPercent(percentOfRange(value)) }}%
                </title>
              </circle>
            }
          }
        </svg>

        @if (hoverPoint()) {
          <div class="point-tooltip" [style.left.px]="hoverPoint()!.x" [style.top.px]="hoverPoint()!.y">
            <strong>{{ hoverPoint()!.interval }}</strong>
            <span>{{ hoverPoint()!.seriesName }}: {{ formatValue(hoverPoint()!.value) }} {{ widget().options.unit }}</span>
            <span>Range usage: {{ formatPercent(hoverPoint()!.rangeUsage) }}%</span>
            @for (detail of hoverPoint()!.details; track detail.label) {
              <span>{{ detail.label }}: {{ formatValue(detail.value) }} {{ detail.unit }}</span>
            }
          </div>
        }
      </div>

      <div class="axis-labels">
        <span>
          {{ widget().options.yAxisLabel }}
          <span class="min-label">Min {{ formatValue(widget().options.minY) }}</span>
          <span class="max-label">Max {{ formatValue(widget().options.maxY) }}</span>
        </span>
        <span>{{ widget().options.xAxisLabel }}</span>
      </div>

      <div class="axis-info" aria-label="Line axis values">
        <span>
          Y ticks:
          @for (tick of yAxisTicks(); track tick.value) {
            <span [class]="'value-chip ' + valueClass(tick.value)">{{ formatValue(tick.value) }}</span>@if (!$last) {, }
          }
        </span>
        <span>
          X ticks:
          @for (label of xAxisTickLabels(); track label.label + label.x) {
            {{ label.label }}@if (!$last) {, }
          }
        </span>
      </div>

      @if (widget().options.showLegend) {
        <ul class="legend" aria-label="Series legend">
          @for (series of widget().data.series; track series.name; let seriesIndex = $index) {
            <li>
              <span class="dot" [style.background-color]="palette[seriesIndex % palette.length]"></span>
              {{ series.name }}
            </li>
          }
        </ul>
      }

      <ul class="series-insights" aria-label="Series statistics">
        @for (series of widget().data.series; track series.name; let seriesIndex = $index) {
          <li>
            <strong>{{ series.name }}</strong>
            <span>
              Latest <span [class]="'value-chip ' + valueClass(seriesSummaries()[seriesIndex].latest)">{{ formatValue(seriesSummaries()[seriesIndex].latest) }}</span> {{ widget().options.unit }} |
              Avg <span [class]="'value-chip ' + valueClass(seriesSummaries()[seriesIndex].avg)">{{ formatValue(seriesSummaries()[seriesIndex].avg) }}</span> |
              <span class="min-label">Min <span [class]="'value-chip ' + valueClass(seriesSummaries()[seriesIndex].min)">{{ formatValue(seriesSummaries()[seriesIndex].min) }}</span></span> |
              <span class="max-label">Max <span [class]="'value-chip ' + valueClass(seriesSummaries()[seriesIndex].max)">{{ formatValue(seriesSummaries()[seriesIndex].max) }}</span></span> |
              Delta <span [class]="'value-chip ' + valueClass(seriesSummaries()[seriesIndex].delta)">{{ formatValue(seriesSummaries()[seriesIndex].delta) }}</span>
            </span>
          </li>
        }
      </ul>
    </app-widget-card>
  `,
  styles: `
    svg {
      width: 100%;
      height: 170px;
      overflow: visible;
    }

    .chart-shell {
      position: relative;
    }

    .axis {
      stroke: #94a3b8;
      stroke-width: 1;
    }

    .tick-line {
      stroke: rgb(148 163 184 / 20%);
      stroke-width: 1;
    }

    .tick-label {
      fill: #cbd5e1;
      font-size: 0.68rem;
      text-anchor: end;
    }

    .tick-label--x {
      text-anchor: middle;
    }

    .trend-line {
      fill: none;
      stroke-width: 2.5;
      stroke-linejoin: round;
      stroke-linecap: round;
    }

    .point {
      stroke: #0f172a;
      stroke-width: 1;
      cursor: crosshair;
    }

    .point-tooltip {
      position: absolute;
      min-width: 150px;
      max-width: 210px;
      pointer-events: none;
      z-index: 3;
      display: flex;
      flex-direction: column;
      gap: 0.12rem;
      border: 1px solid rgb(56 189 248 / 45%);
      background: rgb(15 23 42 / 94%);
      color: #e2e8f0;
      border-radius: 0.5rem;
      padding: 0.35rem 0.45rem;
      font-size: 0.7rem;
      box-shadow: 0 8px 18px rgb(2 6 23 / 45%);
    }

    .point-tooltip strong {
      color: #f8fafc;
      font-size: 0.72rem;
    }

    .axis-labels {
      display: flex;
      justify-content: space-between;
      color: #9fb2c8;
      font-size: 0.72rem;
      margin-top: 0.2rem;
    }

    .min-label,
    .max-label {
      display: inline-block;
      margin-left: 0.28rem;
      border-radius: 999px;
      padding: 0.06rem 0.38rem;
      font-weight: 700;
    }

    .min-label {
      border: 1px solid rgb(34 197 94 / 45%);
      background: rgb(34 197 94 / 16%);
      color: #bbf7d0;
    }

    .max-label {
      border: 1px solid rgb(239 68 68 / 45%);
      background: rgb(239 68 68 / 16%);
      color: #fecaca;
    }

    .axis-info {
      margin-top: 0.2rem;
      display: grid;
      gap: 0.14rem;
      color: #cbd5e1;
      font-size: 0.7rem;
    }

    .value-chip {
      display: inline-block;
      border-radius: 999px;
      padding: 0.02rem 0.3rem;
      font-weight: 700;
      white-space: nowrap;
    }

    .value-good {
      color: #bbf7d0;
      fill: #bbf7d0;
      background: rgb(34 197 94 / 14%);
    }

    .value-bad {
      color: #fde68a;
      fill: #fde68a;
      background: rgb(245 158 11 / 14%);
    }

    .value-danger {
      color: #fecaca;
      fill: #fecaca;
      background: rgb(239 68 68 / 14%);
    }

    .legend {
      display: flex;
      flex-wrap: wrap;
      gap: 0.8rem;
      list-style: none;
      padding: 0;
      margin: 0.35rem 0 0;
      color: #d4deea;
      font-size: 0.75rem;
    }

    .dot {
      width: 0.55rem;
      height: 0.55rem;
      border-radius: 50%;
      display: inline-block;
      margin-right: 0.35rem;
    }

    .series-insights {
      list-style: none;
      margin: 0.45rem 0 0;
      padding: 0;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 0.4rem;
      font-size: 0.72rem;
      color: #d4deea;
    }

    .series-insights li {
      border: 1px solid rgb(148 163 184 / 30%);
      border-radius: 0.5rem;
      padding: 0.3rem 0.45rem;
      background: rgb(15 23 42 / 35%);
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
    }

    .series-insights strong {
      color: #f8fafc;
      font-weight: 600;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LineWidgetComponent {
  readonly widget = input.required<LineWidget>();
  readonly palette = ['#38bdf8', '#22c55e', '#f59e0b', '#f97316'];
  readonly hoverPoint = signal<HoverPointState | null>(null);
  readonly safeRange = computed(() => {
    const options = this.widget().options;
    return Math.max(1, options.maxY - options.minY);
  });

  readonly seriesSummaries = computed((): readonly LineSeriesSummary[] => {
    return this.widget().data.series.map((series) => {
      const values = series.values;
      if (!values.length) {
        return {
          min: 0,
          max: 0,
          avg: 0,
          latest: 0,
          delta: 0,
          sampleCount: 0
        };
      }

      const min = Math.min(...values);
      const max = Math.max(...values);
      const total = values.reduce((acc, value) => acc + value, 0);
      const avg = total / values.length;
      const latest = values[values.length - 1];
      const delta = latest - values[0];

      return {
        min,
        max,
        avg,
        latest,
        delta,
        sampleCount: values.length
      };
    });
  });

  readonly yAxisTicks = computed((): readonly AxisTick[] => {
    const options = this.widget().options;
    const tickCount = 5;
    const step = (options.maxY - options.minY) / (tickCount - 1 || 1);

    return Array.from({ length: tickCount }, (_, index) => {
      const value = options.minY + step * index;
      const y = this.buildPoint(value, 0, 1).y;
      return { value, y };
    }).reverse();
  });

  readonly xAxisTickLabels = computed((): readonly AxisLabel[] => {
    const labels = this.resolvedLabels();
    if (!labels.length) {
      return [];
    }

    const maxLabels = 5;
    const step = Math.max(1, Math.ceil(labels.length / maxLabels));
    const ticks: AxisLabel[] = [];

    labels.forEach((label, index) => {
      const isFirst = index === 0;
      const isLast = index === labels.length - 1;
      const matchesStep = index % step === 0;
      if (!isFirst && !isLast && !matchesStep) {
        return;
      }

      ticks.push({
        x: this.buildPoint(0, index, labels.length).x,
        label
      });
    });

    return ticks;
  });

  buildSeriesPoints(values: readonly number[]): string {
    if (!values.length) {
      return '';
    }

    const options = this.widget().options;
    const chartWidth = 270;
    const chartHeight = 135;
    const minY = options.minY;
    const range = this.safeRange();
    const step = values.length > 1 ? chartWidth / (values.length - 1) : 0;

    return values
      .map((value, index) => {
        const point = this.buildPoint(value, index, values.length);
        const x = point.x;
        const y = point.y;
        return `${x.toFixed(2)},${y.toFixed(2)}`;
      })
      .join(' ');
  }

  buildPoint(value: number, index: number, seriesLength: number): { x: number; y: number } {
    const options = this.widget().options;
    const chartWidth = 270;
    const chartHeight = 135;
    const minY = options.minY;
    const range = this.safeRange();
    const step = seriesLength > 1 ? chartWidth / (seriesLength - 1) : 0;
    const x = 30 + step * index;
    const ratio = (value - minY) / range;
    const y = 145 - Math.min(Math.max(ratio, 0), 1) * chartHeight;
    return { x, y };
  }

  percentOfRange(value: number): number {
    const minY = this.widget().options.minY;
    const range = this.safeRange();
    return ((value - minY) / range) * 100;
  }

  formatPercent(value: number): string {
    return Math.min(Math.max(value, 0), 100).toFixed(1);
  }

  formatValue(value: number): string {
    return Number.isInteger(value) ? value.toString() : value.toFixed(2);
  }

  valueClass(value: number): string {
    const ratio = this.percentOfRange(value);
    if (ratio >= 85) {
      return 'value-danger';
    }

    if (ratio >= 60) {
      return 'value-bad';
    }

    return 'value-good';
  }

  valueColor(value: number): string {
    const statusClass = this.valueClass(value);
    if (statusClass === 'value-danger') {
      return '#ef4444';
    }

    if (statusClass === 'value-bad') {
      return '#f59e0b';
    }

    return '#22c55e';
  }

  showPointTooltip(event: MouseEvent, seriesName: string, value: number, valueIndex: number): void {
    const labels = this.resolvedLabels();
    const interval = labels[valueIndex] ?? `${valueIndex + 1}`;
    const details = this.widget().data.intervalHoverMetrics?.[interval] ?? [];
    const currentTarget = event.currentTarget as SVGCircleElement | null;
    const container = currentTarget?.closest('.chart-shell') as HTMLElement | null;

    if (!container) {
      this.hoverPoint.set(null);
      return;
    }

    const rect = container.getBoundingClientRect();
    const tooltipWidth = 210;
    const tooltipHeight = 64 + details.length * 16;
    const padding = 8;
    const cursorX = event.clientX - rect.left;
    const cursorY = event.clientY - rect.top;

    const maxLeft = Math.max(padding, rect.width - tooltipWidth - padding);
    const preferredLeft = cursorX + 10;
    const x = Math.min(Math.max(preferredLeft, padding), maxLeft);

    const preferredAbove = cursorY - tooltipHeight - 10;
    const maxTop = Math.max(padding, rect.height - tooltipHeight - padding);
    const y = preferredAbove >= padding
      ? Math.min(preferredAbove, maxTop)
      : Math.min(Math.max(cursorY + 10, padding), maxTop);

    this.hoverPoint.set({
      x,
      y,
      interval,
      seriesName,
      value,
      rangeUsage: this.percentOfRange(value),
      details
    });
  }

  hidePointTooltip(): void {
    this.hoverPoint.set(null);
  }

  private resolvedLabels(): readonly string[] {
    const labels = this.widget().data.labels;
    if (labels.length > 0) {
      return labels;
    }

    const firstSeriesLength = this.widget().data.series[0]?.values.length ?? 0;
    return Array.from({ length: firstSeriesLength }, (_, index) => `S${index + 1}`);
  }
}
