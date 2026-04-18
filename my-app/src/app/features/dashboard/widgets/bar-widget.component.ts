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

@Component({
  selector: 'app-bar-widget',
  standalone: true,
  imports: [WidgetCardComponent],
  template: `
    <app-widget-card [title]="widget().title" [subtitle]="widget().subtitle" [meta]="widget().options.unit">
      <svg viewBox="0 0 320 170" role="img" [attr.aria-label]="widget().title">
        <line x1="30" y1="10" x2="30" y2="145" class="axis" />
        <line x1="30" y1="145" x2="300" y2="145" class="axis" />

        @for (bar of barRects(); track $index) {
          <rect
            [attr.x]="bar.x"
            [attr.y]="bar.y"
            [attr.width]="bar.width"
            [attr.height]="bar.height"
            [attr.fill]="bar.fill"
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
            class="bar-value"
          >
            {{ formatValue(bar.value) }}
          </text>
        }
      </svg>

      <div class="axis-labels">
        <span>{{ widget().options.yAxisLabel }} ({{ widget().options.minY }}-{{ widget().options.maxY }})</span>
        <span>{{ widget().options.xAxisLabel }}</span>
      </div>

      <ul class="categories" aria-label="Bar categories">
        @for (category of widget().data.categories; track category) {
          <li>{{ category }}</li>
        }
      </ul>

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
              Total {{ formatValue(summary.total) }} {{ widget().options.unit }} | Top {{ summary.dominantSeries }}:
              {{ formatValue(summary.dominantValue) }}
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

    .categories {
      list-style: none;
      margin: 0.3rem 0 0;
      padding: 0;
      display: flex;
      justify-content: space-between;
      color: #d4deea;
      font-size: 0.72rem;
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

  readonly categorySummaries = computed((): readonly CategorySummary[] => {
    const widget = this.widget();

    return widget.data.categories.map((category, categoryIndex) => {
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

  readonly barRects = computed((): readonly BarRect[] => {
    const widget = this.widget();
    const categories = widget.data.categories;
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
}
