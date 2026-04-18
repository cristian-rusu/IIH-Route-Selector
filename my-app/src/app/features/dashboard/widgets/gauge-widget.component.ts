import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { WidgetCardComponent } from '../../../shared/components/widget-card.component';
import { GaugeWidget } from '../models/dashboard.model';

interface GaugeMarker {
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
  readonly label: string;
  readonly value: number;
}

@Component({
  selector: 'app-gauge-widget',
  standalone: true,
  imports: [WidgetCardComponent, DecimalPipe],
  template: `
    <app-widget-card [title]="widget().title" [subtitle]="widget().subtitle" [meta]="widget().options.unit">
      <svg viewBox="0 0 320 215" role="img" [attr.aria-label]="widget().title">
        <title>{{ gaugeSummary() }}</title>
        <path [attr.d]="arcPath()" class="gauge-track">
          <title>Gauge range: {{ widget().options.min }} to {{ widget().options.max }} {{ widget().options.unit }}</title>
        </path>
        <path [attr.d]="valueArcPath()" class="gauge-value" [attr.stroke]="gaugeColor()">
          <title>Current value: {{ clampedValue() }} {{ widget().options.unit }}</title>
        </path>

        @for (marker of thresholdMarkers(); track marker.label) {
          <line [attr.x1]="marker.x1" [attr.y1]="marker.y1" [attr.x2]="marker.x2" [attr.y2]="marker.y2" class="threshold">
            <title>{{ marker.label }}: {{ marker.value }} {{ widget().options.unit }}</title>
          </line>
        }

        @if (targetMarker()) {
          <line
            [attr.x1]="targetMarker()!.x1"
            [attr.y1]="targetMarker()!.y1"
            [attr.x2]="targetMarker()!.x2"
            [attr.y2]="targetMarker()!.y2"
            class="target"
          >
            <title>Target: {{ widget().data.target }} {{ widget().options.unit }}</title>
          </line>
        }

        @if (needleTip()) {
          <line x1="160" y1="158" [attr.x2]="needleTip()!.x" [attr.y2]="needleTip()!.y" class="needle">
            <title>Needle indicates: {{ clampedValue() }} {{ widget().options.unit }}</title>
          </line>
          <circle cx="160" cy="158" r="6" class="needle-cap">
            <title>Current fill level: {{ clampedValue() }} {{ widget().options.unit }}</title>
          </circle>
        }

        <text x="160" y="132" class="value">{{ clampedValue() | number: '1.0-0' }} {{ widget().options.unit }}</text>
        <text x="160" y="151" class="range">{{ widget().options.min }} - {{ widget().options.max }}</text>
        @if (widget().data.target !== undefined) {
          <text x="160" y="170" class="target-label">Target: {{ widget().data.target | number: '1.0-0' }} {{ widget().options.unit }}</text>
        }
      </svg>

      <ul class="threshold-list" aria-label="Gauge thresholds">
        @for (threshold of widget().options.thresholds; track threshold.label) {
          <li>{{ threshold.label }}: {{ threshold.value }} {{ widget().options.unit }}</li>
        }
      </ul>
    </app-widget-card>
  `,
  styles: `
    svg {
      width: 100%;
      height: 210px;
    }

    .gauge-track {
      stroke: rgb(148 163 184 / 30%);
      stroke-width: 16;
      fill: none;
      stroke-linecap: round;
    }

    .gauge-value {
      stroke-width: 16;
      fill: none;
      stroke-linecap: round;
      transition: stroke 160ms ease;
    }

    .threshold {
      stroke: #f59e0b;
      stroke-width: 2;
    }

    .target {
      stroke: #f43f5e;
      stroke-width: 3;
    }

    .needle {
      stroke: #f8fafc;
      stroke-width: 2;
      opacity: 0.95;
    }

    .needle-cap {
      fill: #e2e8f0;
      stroke: #1e293b;
      stroke-width: 1;
    }

    .value {
      fill: #f8fafc;
      text-anchor: middle;
      font-size: 1rem;
      font-weight: 700;
    }

    .range {
      fill: #9fb2c8;
      text-anchor: middle;
      font-size: 0.75rem;
    }

    .target-label {
      fill: #93c5fd;
      text-anchor: middle;
      font-size: 0.72rem;
      font-weight: 600;
    }

    .threshold-list {
      margin: 0.25rem 0 0;
      padding: 0;
      list-style: none;
      display: flex;
      gap: 0.6rem;
      flex-wrap: wrap;
      font-size: 0.72rem;
      color: #d4deea;
    }

    .threshold-list li {
      border: 1px solid rgb(148 163 184 / 30%);
      border-radius: 999px;
      padding: 0.08rem 0.45rem;
      background: rgb(15 23 42 / 40%);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GaugeWidgetComponent {
  readonly widget = input.required<GaugeWidget>();
  private readonly centerX = 160;
  private readonly centerY = 158;
  private readonly radius = 92;
  private readonly startAngle = 180;
  private readonly endAngle = 0;

  readonly clampedValue = computed(() => {
    const value = this.widget().data.value;
    const min = this.widget().options.min;
    const max = this.widget().options.max;
    return Math.min(Math.max(value, min), max);
  });

  readonly gaugeColor = computed(() => {
    const value = this.clampedValue();
    const thresholds = [...this.widget().options.thresholds].sort((left, right) => left.value - right.value);

    if (thresholds.length < 2) {
      return '#22c55e';
    }

    if (value >= thresholds[thresholds.length - 1].value) {
      return '#ef4444';
    }

    if (value >= thresholds[thresholds.length - 2].value) {
      return '#f59e0b';
    }

    return '#22c55e';
  });

  readonly gaugeSummary = computed(() => {
    const current = this.clampedValue();
    const min = this.widget().options.min;
    const max = this.widget().options.max;
    const unit = this.widget().options.unit;
    const target = this.widget().data.target;
    const percentage = ((current - min) / Math.max(1, max - min)) * 100;
    const targetLabel = target === undefined ? 'no target set' : `target ${target} ${unit}`;
    return `Current level ${current} ${unit}, ${percentage.toFixed(1)} percent of range, ${targetLabel}.`;
  });

  readonly valueArcPath = computed(() => {
    const ratio = this.normalizeValue(this.clampedValue());
    if (ratio <= 0) {
      return '';
    }

    const end = this.startAngle + (this.endAngle - this.startAngle) * ratio;
    return this.describeArc(this.startAngle, end);
  });

  readonly arcPath = computed(() => this.describeArc(this.startAngle, this.endAngle));

  readonly thresholdMarkers = computed((): readonly GaugeMarker[] => {
    return this.widget().options.thresholds.map((threshold) => {
      const ratio = this.normalizeValue(threshold.value);
      const angle = this.startAngle + (this.endAngle - this.startAngle) * ratio;
      const outer = this.pointAtAngle(angle, this.radius + 6);
      const inner = this.pointAtAngle(angle, this.radius - 16);
      return {
        x1: inner.x,
        y1: inner.y,
        x2: outer.x,
        y2: outer.y,
        label: threshold.label,
        value: threshold.value
      };
    });
  });

  readonly targetMarker = computed(() => {
    const target = this.widget().data.target;
    if (target === undefined) {
      return null;
    }

    const ratio = this.normalizeValue(target);
    const angle = this.startAngle + (this.endAngle - this.startAngle) * ratio;
    const outer = this.pointAtAngle(angle, this.radius + 8);
    const inner = this.pointAtAngle(angle, this.radius - 20);

    return {
      x1: inner.x,
      y1: inner.y,
      x2: outer.x,
      y2: outer.y,
      label: 'target'
    };
  });

  readonly needleTip = computed(() => {
    const ratio = this.normalizeValue(this.clampedValue());
    const angle = this.startAngle + (this.endAngle - this.startAngle) * ratio;
    return this.pointAtAngle(angle, this.radius - 24);
  });

  private normalizeValue(value: number): number {
    const min = this.widget().options.min;
    const max = this.widget().options.max;
    const range = Math.max(1, max - min);
    return Math.min(Math.max((value - min) / range, 0), 1);
  }

  private describeArc(startAngle: number, endAngle: number): string {
    const start = this.pointAtAngle(startAngle, this.radius);
    const end = this.pointAtAngle(endAngle, this.radius);
    const largeArcFlag = Math.abs(endAngle - startAngle) <= 180 ? '0' : '1';
    return `M ${start.x} ${start.y} A ${this.radius} ${this.radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
  }

  private pointAtAngle(angle: number, radius: number): { x: number; y: number } {
    const radians = (angle * Math.PI) / 180;
    return {
      x: this.centerX + radius * Math.cos(radians),
      y: this.centerY + radius * Math.sin(radians)
    };
  }
}
