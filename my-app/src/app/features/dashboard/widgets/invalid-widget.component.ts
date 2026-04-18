import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { WidgetCardComponent } from '../../../shared/components/widget-card.component';
import { DashboardWidget } from '../models/dashboard.model';

@Component({
  selector: 'app-invalid-widget',
  standalone: true,
  imports: [WidgetCardComponent],
  template: `
    <app-widget-card [title]="widget().title" [subtitle]="widget().subtitle" meta="Invalid configuration">
      <p class="message">{{ reason() || 'Widget could not be rendered safely.' }}</p>
    </app-widget-card>
  `,
  styles: `
    .message {
      margin: 0;
      color: #fbbf24;
      font-size: 0.85rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InvalidWidgetComponent {
  readonly widget = input.required<DashboardWidget>();
  readonly reason = input<string>();
}
