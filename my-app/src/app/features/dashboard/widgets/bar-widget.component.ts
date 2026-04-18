import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { WidgetCardComponent } from '../../../shared/components/widget-card.component';
import { BarWidget } from '../models/dashboard.model';

interface BarRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly fill: string;
  readonly seriesName: string;
  readonly category: string;
  readonly value: number;
  readonly categoryTotal: number;
  readonly shareOfCategory: number;
}

interface CategorySummary {
  readonly category: string;
  readonly total: number;
  readonly dominantSeries: string;
  readonly dominantValue: number;
}

interface AxisTick {
  readonly value: number;
  readonly y: number;
}

@Component({
  selector: 'app-bar-widget',
  standalone: true,
  imports: [WidgetCardComponent],
  template: `
    <app-widget-card [title]="widget().title" [subtitle]="widget().subtitle" [meta]="widget().options.unit">
      <svg viewBox="0 0 320 170" role="img" [attr.aria-label]="widget().title">
        @for (tick of yAxisTicks(); track tick.value) {
          <line x1="30" [attr.y1]="tick.y" x2="300" [attr.y2]="tick.y" class="tick-line" />
          <text x="26" [attr.y]="tick.y + 3" [attr.class]="'tick-label ' + valueClass(tick.value)">{{ formatValue(tick.value) }}</text>
        }

        <line x1="30" y1="10" x2="30" y2="145" class="axis" />
        <line x1="30" y1="145" x2="300" y2="145" class="axis" />

        @for (category of categoryLabels(); track category; let categoryIndex = $index) {
          <text [attr.x]="categoryLabelX(categoryIndex)" y="160" class="tick-label tick-label--x">
            {{ category }}
          </text>
        }

        @for (bar of barRects(); track $index) {
          <rect
            [attr.x]="bar.x"
            [attr.y]="bar.y"
            [attr.width]="bar.width"
            [attr.height]="bar.height"
            [attr.fill]="valueColor(bar.value)"
            rx="2"
          >
            <title>
              {{ bar.seriesName }} | {{ widget().options.xAxisLabel }}: {{ bar.category }} |
              {{ widget().options.yAxisLabel }}: {{ formatValue(bar.value) }} {{ widget().options.unit }} |
              Category total: {{ formatValue(bar.categoryTotal) }} {{ widget().options.unit }} | Share:
              {{ formatPercent(bar.shareOfCategory) }}% | Range usage:
              {{ formatPercent(percentOfRange(bar.value)) }}%
            </title>
          </rect>

          <text
            [attr.x]="bar.x + bar.width / 2"
            [attr.y]="bar.y - 4"
            [attr.class]="'bar-value ' + valueClass(bar.value)"
          >
            {{ formatValue(bar.value) }}
          </text>
        }
      </svg>

      <div class="axis-labels">
        <span>
          {{ widget().options.yAxisLabel }}
          <span class="min-label">Min {{ formatValue(widget().options.minY) }}</span>
          <span class="max-label">Max {{ formatValue(widget().options.maxY) }}</span>
        </span>
        <span>{{ widget().options.xAxisLabel }}</span>
      </div>

      <div class="axis-info" aria-label="Bar axis values">
        <span>
          Y ticks:
          @for (tick of yAxisTicks(); track tick.value) {
            <span [class]="'value-chip ' + valueClass(tick.value)">{{ formatValue(tick.value) }}</span>@if (!$last) {, }
          }
        </span>
        <span>
          X ticks:
          @for (category of categoryLabels(); track category) {
            {{ category }}@if (!$last) {, }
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

      <ul class="category-insights" aria-label="Category summary">
        @for (summary of categorySummaries(); track summary.category) {
          <li>
            <strong>{{ summary.category }}</strong>
            <span>
              Total <span [class]="'value-chip ' + valueClass(summary.total)">{{ formatValue(summary.total) }}</span> {{ widget().options.unit }} |
              Top {{ summary.dominantSeries }}:
              <span [class]="'value-chip ' + valueClass(summary.dominantValue)">{{ formatValue(summary.dominantValue) }}</span>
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

    .bar-value {
      fill: #cbd5e1;
      text-anchor: middle;
      font-size: 0.63rem;
      font-weight: 600;
      pointer-events: none;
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
      margin: 0.4rem 0 0;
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

    .category-insights {
      list-style: none;
      margin: 0.45rem 0 0;
      padding: 0;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
      gap: 0.4rem;
      font-size: 0.72rem;
      color: #d4deea;
    }

    .category-insights li {
      border: 1px solid rgb(148 163 184 / 30%);
      border-radius: 0.5rem;
      padding: 0.3rem 0.45rem;
      background: rgb(15 23 42 / 35%);
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
    }

    .category-insights strong {
      color: #f8fafc;
      font-weight: 600;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BarWidgetComponent {
  readonly widget = input.required<BarWidget>();
  readonly palette = ['#60a5fa', '#f97316', '#22c55e', '#facc15'];

  readonly categoryLabels = computed((): readonly string[] => {
    const categories = this.widget().data.categories;
    if (categories.length > 0) {
      return categories;
    }

    const fallbackLength = this.widget().data.series[0]?.values.length ?? 0;
    return Array.from({ length: fallbackLength }, (_, index) => `C${index + 1}`);
  });

  readonly categorySummaries = computed((): readonly CategorySummary[] => {
    const widget = this.widget();

    return this.categoryLabels().map((category, categoryIndex) => {
      let total = 0;
      let dominantSeries = 'n/a';
      let dominantValue = Number.NEGATIVE_INFINITY;

      widget.data.series.forEach((series) => {
        const value = series.values[categoryIndex] ?? 0;
        total += value;
        if (value > dominantValue) {
          dominantValue = value;
          dominantSeries = series.name;
        }
      });

      return {
        category,
        total,
        dominantSeries,
        dominantValue: Number.isFinite(dominantValue) ? dominantValue : 0
      };
    });
  });

  readonly yAxisTicks = computed((): readonly AxisTick[] => {
    const options = this.widget().options;
    const tickCount = 5;
    const step = (options.maxY - options.minY) / (tickCount - 1 || 1);

    return Array.from({ length: tickCount }, (_, index) => {
      const value = options.minY + step * index;
      return {
        value,
        y: this.yFromValue(value)
      };
    }).reverse();
  });

  readonly barRects = computed((): readonly BarRect[] => {
    const widget = this.widget();
    const categories = this.categoryLabels();
    const series = widget.data.series;
    const result: BarRect[] = [];
    const chartWidth = 270;
    const chartHeight = 135;
    const range = Math.max(1, widget.options.maxY - widget.options.minY);
    const categoryBandWidth = categories.length ? chartWidth / categories.length : chartWidth;
    const seriesCount = Math.max(series.length, 1);
    const barWidth = (categoryBandWidth * 0.75) / seriesCount;

    categories.forEach((_, categoryIndex) => {
      const categoryTotal = series.reduce((total, seriesItem) => total + (seriesItem.values[categoryIndex] ?? 0), 0);

      series.forEach((seriesItem, seriesIndex) => {
        const value = seriesItem.values[categoryIndex] ?? 0;
        const normalized = Math.min(Math.max((value - widget.options.minY) / range, 0), 1);
        const height = normalized * chartHeight;
        const shareOfCategory = categoryTotal <= 0 ? 0 : (value / categoryTotal) * 100;

        result.push({
          x: 30 + categoryIndex * categoryBandWidth + categoryBandWidth * 0.125 + seriesIndex * barWidth,
          y: 145 - height,
          width: barWidth - 2,
          height,
          fill: this.palette[seriesIndex % this.palette.length],
          seriesName: seriesItem.name,
          category: categories[categoryIndex],
          value,
          categoryTotal,
          shareOfCategory
        });
      });
    });

    return result;
  });

  percentOfRange(value: number): number {
    const options = this.widget().options;
    const range = Math.max(1, options.maxY - options.minY);
    return ((value - options.minY) / range) * 100;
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

  categoryLabelX(categoryIndex: number): number {
    const categories = this.categoryLabels();
    const chartWidth = 270;
    const categoryBandWidth = categories.length ? chartWidth / categories.length : chartWidth;
    return 30 + categoryIndex * categoryBandWidth + categoryBandWidth / 2;
  }

  private yFromValue(value: number): number {
    const options = this.widget().options;
    const chartHeight = 135;
    const range = Math.max(1, options.maxY - options.minY);
    const normalized = Math.min(Math.max((value - options.minY) / range, 0), 1);
    return 145 - normalized * chartHeight;
  }
}
