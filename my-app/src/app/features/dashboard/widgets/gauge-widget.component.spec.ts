import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GaugeWidgetComponent } from './gauge-widget.component';
import { GaugeWidget } from '../models/dashboard.model';

describe('GaugeWidgetComponent', () => {
  let fixture: ComponentFixture<GaugeWidgetComponent>;

  const widget: GaugeWidget = {
    id: 'gauge-1',
    type: 'gauge',
    title: 'Fill Level',
    subtitle: 'Test gauge',
    layout: { col: 0, row: 0, colSpan: 4, rowSpan: 2 },
    options: {
      unit: 'L',
      min: 0,
      max: 100,
      thresholds: [
        { label: 'Low', value: 25 },
        { label: 'Warn', value: 60 },
        { label: 'High', value: 100 }
      ]
    },
    data: {
      value: 70,
      target: 80
    }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GaugeWidgetComponent],
      providers: [provideZonelessChangeDetection()]
    }).compileComponents();

    fixture = TestBed.createComponent(GaugeWidgetComponent);
    fixture.componentRef.setInput('widget', widget);
    fixture.detectChanges();
  });

  it('renders thresholds and target marker', () => {
    const host = fixture.nativeElement as HTMLElement;
    const thresholdLines = host.querySelectorAll('.threshold');
    const targetMarker = host.querySelector('.target');

    expect(thresholdLines.length).toBe(3);
    expect(targetMarker).not.toBeNull();
  });
});
