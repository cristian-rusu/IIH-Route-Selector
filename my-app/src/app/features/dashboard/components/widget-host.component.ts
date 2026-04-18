import { ChangeDetectionStrategy, Component, computed, input, inject } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { DashboardWidget } from '../models/dashboard.model';
import { WidgetValidationService } from '../services/widget-validation.service';
import { WIDGET_COMPONENT_REGISTRY } from './widget-registry';
import { InvalidWidgetComponent } from '../widgets/invalid-widget.component';

@Component({
  selector: 'app-widget-host',
  standalone: true,
  imports: [NgComponentOutlet, InvalidWidgetComponent],
  template: `
    @if (!validation().valid) {
      <app-invalid-widget [widget]="widget()" [reason]="validation().reason" />
    } @else {
      <ng-container *ngComponentOutlet="componentType(); inputs: { widget: widget() }"></ng-container>
    }
  `,
  styles: `
    :host {
      display: flex;
      width: 100%;
      height: 100%;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WidgetHostComponent {
  private readonly validationService = inject(WidgetValidationService);

  readonly widget = input.required<DashboardWidget>();
  readonly validation = computed(() => this.validationService.validate(this.widget()));
  readonly componentType = computed(() => WIDGET_COMPONENT_REGISTRY[this.widget().type]);
}
