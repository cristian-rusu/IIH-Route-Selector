import { TimeRange } from '../../../shared/models/time-range.model';

export type WidgetType = 'line' | 'bar' | 'gauge';

export interface DashboardLayout {
  readonly columns: number;
  readonly rowHeight: number;
}

export interface WidgetLayout {
  readonly col: number;
  readonly row: number;
  readonly colSpan: number;
  readonly rowSpan: number;
}

export interface ChartSeries {
  readonly name: string;
  readonly values: readonly number[];
}

export interface IntervalHoverMetric {
  readonly label: string;
  readonly value: number;
  readonly unit: string;
}

export interface CartesianWidgetOptions {
  readonly xAxisLabel: string;
  readonly yAxisLabel: string;
  readonly showLegend: boolean;
  readonly stacked: boolean;
  readonly unit: string;
  readonly minY: number;
  readonly maxY: number;
}

export interface GaugeThreshold {
  readonly label: string;
  readonly value: number;
}

export interface GaugeWidgetOptions {
  readonly unit: string;
  readonly min: number;
  readonly max: number;
  readonly thresholds: readonly GaugeThreshold[];
}

export interface BaseWidget {
  readonly id: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly layout: WidgetLayout;
}

export interface LineWidget extends BaseWidget {
  readonly type: 'line';
  readonly options: CartesianWidgetOptions;
  readonly data: {
    readonly labels: readonly string[];
    readonly series: readonly ChartSeries[];
    readonly intervalHoverMetrics?: Readonly<Record<string, readonly IntervalHoverMetric[]>>;
  };
}

export interface BarWidget extends BaseWidget {
  readonly type: 'bar';
  readonly options: CartesianWidgetOptions;
  readonly data: {
    readonly categories: readonly string[];
    readonly series: readonly ChartSeries[];
  };
}

export interface GaugeWidget extends BaseWidget {
  readonly type: 'gauge';
  readonly options: GaugeWidgetOptions;
  readonly data: {
    readonly value: number;
    readonly target?: number;
  };
}

export type DashboardWidget = LineWidget | BarWidget | GaugeWidget;

export interface DashboardPayload {
  readonly dashboardId: string;
  readonly title: string;
  readonly description: string;
  readonly generatedAt: string;
  readonly timeRange: TimeRange;
  readonly layout: DashboardLayout;
  readonly widgets: readonly DashboardWidget[];
}
