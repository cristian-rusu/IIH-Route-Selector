import { DashboardWidget, DashboardLayout } from './dashboard.model';
import { TimeRange } from '../../../shared/models/time-range.model';

export interface DashboardPayloadDto {
  dashboardId: string;
  title: string;
  description: string;
  generatedAt: string;
  timeRange: TimeRange;
  layout: DashboardLayout;
  widgets: DashboardWidget[];
}
