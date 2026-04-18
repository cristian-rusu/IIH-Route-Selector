import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { WidgetCardComponent } from '../../../shared/components/widget-card.component';
import { LineWidget } from '../models/dashboard.model';

@Component({
  selector: 'app-line-widget',
  standalone: true,
  imports: [WidgetCardComponent],
  template: `
    <app-widget-card [title]="widget().title" [subtitle]="widget().subtitle" [meta]="widget().options.unit">
      <svg viewBox="0 0 320 170" role="img" [attr.aria-label]="widget().title">
        <line x1="30" y1="10" x2="30" y2="145" class="axis" />
        <line x1="30" y1="145" x2="300" y2="145" class="axis" />

        @for (series of widget().data.series; track series.name; let seriesIndex = $index) {
          <polyline
            [attr.points]="buildSeriesPoints(series.values)"
            [attr.stroke]="palette[seriesIndex % palette.length]"
            class="trend-line"
          >
            <title>
              {{ series.name }} trend | {{ widget().options.xAxisLabel }} vs {{ widget().options.yAxisLabel }} | range:
              {{ widget().options.minY }} - {{ widget().options.maxY }} {{ widget().options.unit }}
            </title>
          </polyline>

          @for (value of series.values; track $index; let valueIndex = $index) {
            <circle
              [attr.cx]="buildPoint(value, valueIndex, series.values.length).x"
              [attr.cy]="buildPoint(value, valueIndex, series.values.length).y"
              [attr.fill]="palette[seriesIndex % palette.length]"
              r="3"
              class="point"
            >
              <title>
                {{ series.name }} | {{ widget().options.xAxisLabel }}: {{ widget().data.labels[valueIndex] }} |
                {{ widget().options.yAxisLabel }}: {{ value }} {{ widget().options.unit }}
              </title>
            </circle>
          }
        }
      </svg>

      <div class="axis-labels">
        <span>{{ widget().options.yAxisLabel }} ({{ widget().options.minY }}-{{ widget().options.maxY }})</span>
        <span>{{ widget().options.xAxisLabel }}</span>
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
    </app-widget-card>
  `,
  styles: `
    svg {
      width: 100%;
      height: 170px;
      overflow: visible;
    }

    .axis {
      stroke: #94a3b8;
      stroke-width: 1;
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
    }

    .axis-labels {
      display: flex;
      justify-content: space-between;
      color: #9fb2c8;
      font-size: 0.72rem;
      margin-top: 0.2rem;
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
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LineWidgetComponent {
  readonly widget = input.required<LineWidget>();
  readonly palette = ['#38bdf8', '#22c55e', '#f59e0b', '#f97316'];
  readonly safeRange = computed(() => {
    const options = this.widget().options;
    return Math.max(1, options.maxY - options.minY);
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
}
