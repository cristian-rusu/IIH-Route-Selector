import { Type } from '@angular/core';
import { DashboardWidget } from '../models/dashboard.model';
import { BarWidgetComponent } from '../widgets/bar-widget.component';
import { GaugeWidgetComponent } from '../widgets/gauge-widget.component';
import { LineWidgetComponent } from '../widgets/line-widget.component';

export interface WidgetComponentInput {
  widget: DashboardWidget;
}

export const WIDGET_COMPONENT_REGISTRY: Record<DashboardWidget['type'], Type<unknown>> = {
  line: LineWidgetComponent,
  bar: BarWidgetComponent,
  gauge: GaugeWidgetComponent
};
