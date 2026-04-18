import { Observable } from 'rxjs';
import { DashboardPayload } from '../models/dashboard.model';

export interface DashboardDataLoader {
  loadDashboard(): Observable<DashboardPayload>;
  readonly sourceLabel: string;
}
