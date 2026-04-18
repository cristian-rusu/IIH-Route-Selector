import { Injectable } from '@angular/core';
import { BarWidget, DashboardWidget, GaugeWidget, LineWidget } from '../models/dashboard.model';

export interface WidgetValidationResult {
  readonly valid: boolean;
  readonly reason?: string;
}

@Injectable({ providedIn: 'root' })
export class WidgetValidationService {
  validate(widget: DashboardWidget): WidgetValidationResult {
    if (widget.layout.colSpan <= 0 || widget.layout.rowSpan <= 0) {
      return { valid: false, reason: 'Invalid layout span values.' };
    }

    if (widget.type === 'line') {
      return this.validateLineWidget(widget);
    }

    if (widget.type === 'bar') {
      return this.validateBarWidget(widget);
    }

    return this.validateGaugeWidget(widget);
  }

  private validateLineWidget(widget: LineWidget): WidgetValidationResult {
    if (!widget.data.labels.length || !widget.data.series.length) {
      return { valid: false, reason: 'Line widget requires labels and at least one series.' };
    }

    const expectedLength = widget.data.labels.length;
    const invalidSeries = widget.data.series.some((series) => series.values.length !== expectedLength);
    return invalidSeries
      ? { valid: false, reason: 'Line series data points must match labels length.' }
      : { valid: true };
  }

  private validateBarWidget(widget: BarWidget): WidgetValidationResult {
    if (!widget.data.categories.length || !widget.data.series.length) {
      return { valid: false, reason: 'Bar widget requires categories and at least one series.' };
    }

    const expectedLength = widget.data.categories.length;
    const invalidSeries = widget.data.series.some((series) => series.values.length !== expectedLength);
    return invalidSeries
      ? { valid: false, reason: 'Bar series data points must match categories length.' }
      : { valid: true };
  }

  private validateGaugeWidget(widget: GaugeWidget): WidgetValidationResult {
    if (widget.options.max <= widget.options.min) {
      return { valid: false, reason: 'Gauge max must be greater than min.' };
    }

    if (widget.data.value < widget.options.min || widget.data.value > widget.options.max) {
      return { valid: false, reason: 'Gauge value is outside configured range.' };
    }

    return { valid: true };
  }
}
