import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-widget-card',
  standalone: true,
  template: `
    <article class="widget-card" role="group" [attr.aria-label]="title()">
      <header class="widget-card__header">
        <div>
          <h3>{{ title() }}</h3>
          @if (subtitle()) {
            <p>{{ subtitle() }}</p>
          }
        </div>
        @if (meta()) {
          <span class="widget-card__meta">{{ meta() }}</span>
        }
      </header>
      <section class="widget-card__body">
        <ng-content />
      </section>
    </article>
  `,
  styles: `
    .widget-card {
      border: 1px solid rgb(148 163 184 / 28%);
      border-radius: 1rem;
      padding: 0.95rem;
      background: linear-gradient(165deg, rgb(30 41 59 / 72%), rgb(15 23 42 / 62%));
      box-shadow: 0 12px 30px rgb(2 6 23 / 28%);
      min-height: 100%;
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }

    .widget-card__header {
      display: flex;
      justify-content: space-between;
      gap: 0.6rem;
      align-items: start;
    }

    h3 {
      margin: 0;
      font-size: 0.95rem;
      color: #f8fafc;
    }

    p {
      margin: 0.15rem 0 0;
      color: #9fb2c8;
      font-size: 0.75rem;
    }

    .widget-card__meta {
      color: #bae6fd;
      font-size: 0.72rem;
      border: 1px solid rgb(56 189 248 / 45%);
      background: rgb(14 116 144 / 20%);
      border-radius: 999px;
      padding: 0.12rem 0.55rem;
      white-space: nowrap;
    }

    .widget-card__body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WidgetCardComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
  readonly meta = input<string>();
}
