import { DashboardPayloadDto } from './dashboard-payload.dto';

export const DASHBOARD_STATIC_PAYLOAD_DTO: DashboardPayloadDto = {
  dashboardId: 'tank-overview-concorde',
  title: 'Concorde Tank Dashboard',
  description: 'Generated dashboard for tank monitoring',
  generatedAt: '2026-04-18T10:30:00Z',
  timeRange: {
    from: '2026-04-18T09:30:00Z',
    to: '2026-04-18T10:30:00Z'
  },
  layout: {
    columns: 12,
    rowHeight: 120
  },
  widgets: [
    {
      id: 'pressure-trend',
      type: 'line',
      title: 'Tank Pressure Over Time',
      subtitle: 'Last 60 minutes',
      layout: {
        col: 0,
        row: 0,
        colSpan: 8,
        rowSpan: 2
      },
      options: {
        xAxisLabel: 'Time',
        yAxisLabel: 'Pressure (bar)',
        showLegend: true,
        stacked: false,
        unit: 'bar',
        minY: 0,
        maxY: 20
      },
      data: {
        labels: ['09:30', '09:40', '09:50', '10:00', '10:10', '10:20', '10:30'],
        series: [
          {
            name: 'Pressure',
            values: [3.2, 4.8, 7.1, 10.4, 13.3, 16.2, 19.5]
          }
        ]
      }
    },
    {
      id: 'temperature-trend',
      type: 'line',
      title: 'Tank Temperature Over Time',
      subtitle: 'Heating phase',
      layout: {
        col: 0,
        row: 2,
        colSpan: 8,
        rowSpan: 2
      },
      options: {
        xAxisLabel: 'Time',
        yAxisLabel: 'Temperature (C)',
        showLegend: true,
        stacked: false,
        unit: 'C',
        minY: 0,
        maxY: 100
      },
      data: {
        labels: ['09:30', '09:40', '09:50', '10:00', '10:10', '10:20', '10:30'],
        series: [
          {
            name: 'Temperature',
            values: [20, 28, 41, 56, 68, 76, 80]
          }
        ]
      }
    },
    {
      id: 'current-level',
      type: 'gauge',
      title: 'Current Tank Level',
      subtitle: 'Live fill level',
      layout: {
        col: 8,
        row: 0,
        colSpan: 4,
        rowSpan: 2
      },
      options: {
        unit: 'L',
        min: 0,
        max: 1600,
        thresholds: [
          { label: 'Low', value: 400 },
          { label: 'Warning', value: 1200 },
          { label: 'Max', value: 1600 }
        ]
      },
      data: {
        value: 1498,
        target: 1600
      }
    },
    {
      id: 'phase-comparison',
      type: 'bar',
      title: 'Average Pressure by Phase',
      subtitle: 'Process comparison',
      layout: {
        col: 8,
        row: 2,
        colSpan: 4,
        rowSpan: 2
      },
      options: {
        xAxisLabel: 'Phase',
        yAxisLabel: 'Avg Pressure (bar)',
        showLegend: false,
        stacked: false,
        unit: 'bar',
        minY: 0,
        maxY: 20
      },
      data: {
        categories: ['Filling', 'Heating', 'Cooling'],
        series: [
          {
            name: 'Average Pressure',
            values: [8.4, 17.2, 6.1]
          }
        ]
      }
    }
  ]
};
