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
}

@Component({
  selector: 'app-bar-widget',
  standalone: true,
  imports: [WidgetCardComponent],
  template: `
    <app-widget-card [title]="widget().title" [subtitle]="widget().subtitle" [meta]="widget().options.unit">
      <svg viewBox="0 0 320 180" role="img" [attr.aria-label]="widget().title">
        <line x1="30" y1="10" x2="30" y2="150" class="axis" />
        <line x1="30" y1="150" x2="300" y2="150" class="axis" />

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
              {{ widget().options.yAxisLabel }}: {{ bar.value }} {{ widget().options.unit }} | range:
              {{ widget().options.minY }} - {{ widget().options.maxY }} {{ widget().options.unit }}
            </title>
          </rect>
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
    </app-widget-card>
  `,
  styles: `
    svg {
      width: 100%;
      height: 180px;
      overflow: visible;
    }

    .axis {
      stroke: #94a3b8;
      stroke-width: 1;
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
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BarWidgetComponent {
  readonly widget = input.required<BarWidget>();
  readonly palette = ['#60a5fa', '#f97316', '#22c55e', '#facc15'];

  readonly barRects = computed((): readonly BarRect[] => {
    const widget = this.widget();
    const categories = widget.data.categories;
    const series = widget.data.series;
    const result: BarRect[] = [];
    const chartWidth = 270;
    const chartHeight = 140;
    const range = Math.max(1, widget.options.maxY - widget.options.minY);
    const categoryBandWidth = categories.length ? chartWidth / categories.length : chartWidth;
    const seriesCount = Math.max(series.length, 1);
    const barWidth = (categoryBandWidth * 0.75) / seriesCount;

    categories.forEach((_, categoryIndex) => {
      series.forEach((seriesItem, seriesIndex) => {
        const value = seriesItem.values[categoryIndex] ?? 0;
        const normalized = Math.min(Math.max((value - widget.options.minY) / range, 0), 1);
        const height = normalized * chartHeight;
        result.push({
          x: 30 + categoryIndex * categoryBandWidth + categoryBandWidth * 0.125 + seriesIndex * barWidth,
          y: 150 - height,
          width: barWidth - 2,
          height,
          fill: this.palette[seriesIndex % this.palette.length],
          seriesName: seriesItem.name,
          category: categories[categoryIndex],
          value
        });
      });
    });

    return result;
  });
}
