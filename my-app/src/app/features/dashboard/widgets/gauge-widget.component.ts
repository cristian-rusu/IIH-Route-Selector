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

interface GaugeBand {
  readonly path: string;
  readonly color: string;
  readonly from: number;
  readonly to: number;
}

interface GaugeLegendItem {
  readonly label: 'Good' | 'Bad' | 'Danger';
  readonly color: string;
  readonly rangeLabel: string;
}

@Component({
  selector: 'app-gauge-widget',
  standalone: true,
  imports: [WidgetCardComponent, DecimalPipe],
  template: `
    <app-widget-card [title]="widget().title" [subtitle]="widget().subtitle" [meta]="widget().options.unit">
      <svg viewBox="0 0 320 190" role="img" [attr.aria-label]="widget().title">
        <title>{{ gaugeSummary() }}</title>

        @for (band of thresholdBands(); track $index) {
          <path [attr.d]="band.path" class="gauge-band" [attr.stroke]="band.color">
            <title>{{ band.from }}-{{ band.to }} {{ widget().options.unit }}</title>
          </path>
        }

        <path [attr.d]="arcPath()" class="gauge-track">
          <title>
            Gauge range: {{ widget().options.min }} to {{ widget().options.max }} {{ widget().options.unit }} |
            Utilization: {{ utilizationPercent() | number: '1.0-1' }}%
          </title>
        </path>
        <path [attr.d]="valueArcPath()" class="gauge-value" [attr.stroke]="gaugeColor()">
          <title>
            Current value: {{ clampedValue() }} {{ widget().options.unit }} | Status: {{ gaugeStatus() }} |
            Utilization: {{ utilizationPercent() | number: '1.0-1' }}%
          </title>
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
            <title>
              Target: {{ widget().data.target }} {{ widget().options.unit }} | Delta:
              {{ targetDelta() | number: '1.0-1' }} {{ widget().options.unit }}
            </title>
          </line>
        }

        @if (needleTip()) {
          <line x1="160" y1="120" [attr.x2]="needleTip()!.x" [attr.y2]="needleTip()!.y" class="needle">
            <title>Needle indicates: {{ clampedValue() }} {{ widget().options.unit }}</title>
          </line>
          <circle cx="160" cy="120" r="6" class="needle-cap">
            <title>Current fill level: {{ clampedValue() }} {{ widget().options.unit }}</title>
          </circle>
        }

        <text x="160" y="106" class="value">{{ clampedValue() | number: '1.0-0' }} {{ widget().options.unit }}</text>
      </svg>

      <div class="level-meter" aria-label="Level utilization meter">
        <div class="level-meter__track">
          <div class="level-meter__fill" [style.width.%]="utilizationPercent()" [style.background-color]="gaugeColor()"></div>
        </div>
      </div>

      <ul class="status-legend" aria-label="Gauge status legend">
        @for (item of statusLegend(); track item.label) {
          <li>
            <span class="legend-dot" [style.background-color]="item.color"></span>
            <strong>{{ item.label }}</strong>
            <span>{{ item.rangeLabel }}</span>
          </li>
        }
      </ul>

      <div class="gauge-readout" aria-label="Gauge readout">
        <span [class]="'value-chip ' + statusClassForValue(clampedValue())">Current: {{ clampedValue() | number: '1.0-1' }} {{ widget().options.unit }}</span>
        <span>Range: <span class="min-label">Min {{ widget().options.min }}</span> <span class="max-label">Max {{ widget().options.max }}</span> {{ widget().options.unit }}</span>
        <span [class]="'value-chip ' + statusClassForValue(clampedValue())">Utilization: {{ utilizationPercent() | number: '1.0-1' }}%</span>
        @if (widget().data.target !== undefined) {
          <span [class]="'value-chip ' + statusClassForValue(widget().data.target!)">Target: {{ widget().data.target | number: '1.0-0' }} {{ widget().options.unit }}</span>
          <span [class]="'value-chip ' + statusClassForValue(clampedValue())">Target delta: {{ targetDelta() | number: '1.0-1' }} {{ widget().options.unit }}</span>
        }
        @if (nextThresholdLabel()) {
          <span>Next threshold: {{ nextThresholdLabel() }}</span>
        }
      </div>

      <div class="gauge-scale" aria-label="Gauge scale">
        <span class="min-label">Min {{ widget().options.min }} {{ widget().options.unit }}</span>
        <span class="max-label">Max {{ widget().options.max }} {{ widget().options.unit }}</span>
      </div>

      <ul class="threshold-list" aria-label="Gauge thresholds">
        @for (threshold of widget().options.thresholds; track threshold.label) {
          <li [class]="statusClassForValue(threshold.value)">{{ threshold.label }}: {{ threshold.value }} {{ widget().options.unit }}</li>
        }
      </ul>

      <div class="gauge-insights" aria-label="Gauge summary">
        <span class="status-pill" [class.status-pill--good]="gaugeStatus() === 'Good'" [class.status-pill--bad]="gaugeStatus() === 'Bad'" [class.status-pill--danger]="gaugeStatus() === 'Danger'">
          Status: {{ gaugeStatus() }}
        </span>
        <span>Utilization: {{ utilizationPercent() | number: '1.0-1' }}%</span>
        @if (widget().data.target !== undefined) {
          <span>Target delta: {{ targetDelta() | number: '1.0-1' }} {{ widget().options.unit }}</span>
        }
      </div>
    </app-widget-card>
  `,
  styles: `
    svg {
      width: 100%;
      height: 190px;
    }

    .gauge-track {
      stroke: rgb(148 163 184 / 30%);
      stroke-width: 16;
      fill: none;
      stroke-linecap: round;
    }

    .gauge-band {
      stroke-width: 16;
      fill: none;
      stroke-linecap: round;
      opacity: 0.35;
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

    .level-meter {
      margin-top: 0.15rem;
    }

    .level-meter__track {
      height: 0.45rem;
      border-radius: 999px;
      background: rgb(148 163 184 / 26%);
      overflow: hidden;
    }

    .level-meter__fill {
      height: 100%;
      border-radius: 999px;
      transition: width 180ms ease;
    }

    .status-legend {
      margin: 0.35rem 0 0;
      padding: 0;
      list-style: none;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      gap: 0.3rem;
      font-size: 0.7rem;
      color: #d4deea;
    }

    .status-legend li {
      display: flex;
      align-items: center;
      gap: 0.32rem;
      border: 1px solid rgb(148 163 184 / 30%);
      border-radius: 0.45rem;
      padding: 0.2rem 0.36rem;
      background: rgb(15 23 42 / 35%);
      min-width: 0;
    }

    .status-legend strong {
      color: #f8fafc;
      font-size: 0.72rem;
    }

    .legend-dot {
      width: 0.55rem;
      height: 0.55rem;
      border-radius: 50%;
      flex: 0 0 auto;
    }

    .gauge-scale {
      margin-top: 0.22rem;
      display: flex;
      justify-content: space-between;
      color: #9fb2c8;
      font-size: 0.7rem;
    }

    .min-label,
    .max-label {
      display: inline-block;
      border-radius: 999px;
      padding: 0.06rem 0.4rem;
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

    .gauge-readout {
      margin-top: 0.25rem;
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
      color: #cbd5e1;
      font-size: 0.72rem;
    }

    .gauge-readout span {
      border: 1px solid rgb(148 163 184 / 30%);
      border-radius: 999px;
      padding: 0.08rem 0.48rem;
      background: rgb(15 23 42 / 35%);
    }

    .value-chip {
      font-weight: 700;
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

    .value-good {
      border-color: rgb(34 197 94 / 55%) !important;
      background: rgb(34 197 94 / 26%) !important;
      color: #bbf7d0;
    }

    .value-bad {
      border-color: rgb(245 158 11 / 55%) !important;
      background: rgb(245 158 11 / 28%) !important;
      color: #fde68a;
    }

    .value-danger {
      border-color: rgb(239 68 68 / 55%) !important;
      background: rgb(239 68 68 / 28%) !important;
      color: #fecaca;
    }

    .gauge-insights {
      margin-top: 0.35rem;
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      color: #cbd5e1;
      font-size: 0.72rem;
    }

    .gauge-insights span {
      border: 1px solid rgb(148 163 184 / 30%);
      border-radius: 999px;
      padding: 0.1rem 0.5rem;
      background: rgb(15 23 42 / 35%);
    }

    .status-pill--good {
      border-color: rgb(34 197 94 / 55%);
      background: rgb(34 197 94 / 18%);
      color: #bbf7d0;
    }

    .status-pill--bad {
      border-color: rgb(245 158 11 / 55%);
      background: rgb(245 158 11 / 18%);
      color: #fde68a;
    }

    .status-pill--danger {
      border-color: rgb(239 68 68 / 55%);
      background: rgb(239 68 68 / 18%);
      color: #fecaca;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GaugeWidgetComponent {
  readonly widget = input.required<GaugeWidget>();
  private readonly centerX = 160;
  private readonly centerY = 120;
  private readonly radius = 72;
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
    const thresholds = this.sortedThresholds();

    if (thresholds.length < 2) {
      return '#22c55e';
    }

    const badStart = thresholds[thresholds.length - 2].value;
    const dangerStart = thresholds[thresholds.length - 1].value;

    if (value >= dangerStart) {
      return '#ef4444';
    }

    if (value >= badStart) {
      return '#f59e0b';
    }

    return '#22c55e';
  });

  readonly gaugeStatus = computed(() => {
    const value = this.clampedValue();
    const thresholds = this.sortedThresholds();

    if (!thresholds.length) {
      return 'Good';
    }

    if (thresholds.length < 2) {
      return value >= thresholds[0].value ? 'Danger' : 'Good';
    }

    const badStart = thresholds[thresholds.length - 2].value;
    const dangerStart = thresholds[thresholds.length - 1].value;

    if (value >= dangerStart) {
      return 'Danger';
    }

    if (value >= badStart) {
      return 'Bad';
    }

    return 'Good';
  });

  readonly statusLegend = computed((): readonly GaugeLegendItem[] => {
    const min = this.widget().options.min;
    const max = this.widget().options.max;
    const thresholds = this.sortedThresholds();

    if (thresholds.length < 2) {
      return [
        { label: 'Good', color: '#22c55e', rangeLabel: this.rangeLabel(min, max) },
        { label: 'Bad', color: '#f59e0b', rangeLabel: 'n/a' },
        { label: 'Danger', color: '#ef4444', rangeLabel: 'n/a' }
      ];
    }

    const badStart = thresholds[thresholds.length - 2].value;
    const dangerStart = thresholds[thresholds.length - 1].value;

    return [
      { label: 'Good', color: '#22c55e', rangeLabel: this.rangeLabel(min, badStart) },
      { label: 'Bad', color: '#f59e0b', rangeLabel: this.rangeLabel(badStart, dangerStart) },
      { label: 'Danger', color: '#ef4444', rangeLabel: this.rangeLabel(dangerStart, max) }
    ];
  });

  readonly nextThresholdLabel = computed(() => {
    const current = this.clampedValue();
    const unit = this.widget().options.unit;
    const next = this.sortedThresholds().find((threshold) => threshold.value > current);
    if (!next) {
      return null;
    }

    return `${next.label} @ ${next.value} ${unit}`;
  });

  readonly utilizationPercent = computed(() => {
    const current = this.clampedValue();
    const min = this.widget().options.min;
    const max = this.widget().options.max;
    return ((current - min) / Math.max(1, max - min)) * 100;
  });

  readonly targetDelta = computed(() => {
    const target = this.widget().data.target;
    if (target === undefined) {
      return 0;
    }

    return this.clampedValue() - target;
  });

  readonly gaugeSummary = computed(() => {
    const current = this.clampedValue();
    const min = this.widget().options.min;
    const max = this.widget().options.max;
    const unit = this.widget().options.unit;
    const target = this.widget().data.target;
    const percentage = this.utilizationPercent();
    const targetLabel = target === undefined ? 'no target set' : `target ${target} ${unit}`;
    return `Current level ${current} ${unit}, ${percentage.toFixed(1)} percent of range, status ${this.gaugeStatus()}, ${targetLabel}.`;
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

  readonly thresholdBands = computed((): readonly GaugeBand[] => {
    const min = this.widget().options.min;
    const max = this.widget().options.max;
    const thresholdValues = this.widget().options.thresholds.map((threshold) => threshold.value);
    const stops = [min, ...thresholdValues, max]
      .map((value) => Math.min(Math.max(value, min), max))
      .sort((left, right) => left - right)
      .filter((value, index, all) => index === 0 || value !== all[index - 1]);

    if (stops.length < 2) {
      return [];
    }

    const bands: GaugeBand[] = [];
    for (let index = 0; index < stops.length - 1; index += 1) {
      const from = stops[index];
      const to = stops[index + 1];
      const start = this.startAngle + (this.endAngle - this.startAngle) * this.normalizeValue(from);
      const end = this.startAngle + (this.endAngle - this.startAngle) * this.normalizeValue(to);

      bands.push({
        path: this.describeArc(start, end),
        color: this.segmentColor(index, stops.length - 1),
        from,
        to
      });
    }

    return bands;
  });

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

  private segmentColor(index: number, totalSegments: number): string {
    if (totalSegments <= 1) {
      return '#22c55e';
    }

    if (index === totalSegments - 1) {
      return '#ef4444';
    }

    if (index === totalSegments - 2) {
      return '#f59e0b';
    }

    return '#22c55e';
  }

  private sortedThresholds() {
    return [...this.widget().options.thresholds].sort((left, right) => left.value - right.value);
  }

  private rangeLabel(from: number, to: number): string {
    if (to < from) {
      return 'n/a';
    }

    return `${from} to ${to} ${this.widget().options.unit}`;
  }

  statusClassForValue(value: number): string {
    const thresholds = this.sortedThresholds();
    if (thresholds.length < 2) {
      return 'value-good';
    }

    const badStart = thresholds[thresholds.length - 2].value;
    const dangerStart = thresholds[thresholds.length - 1].value;
    if (value >= dangerStart) {
      return 'value-danger';
    }

    if (value >= badStart) {
      return 'value-bad';
    }

    return 'value-good';
  }
}
