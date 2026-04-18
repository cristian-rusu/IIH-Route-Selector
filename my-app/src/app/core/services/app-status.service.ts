import { Injectable, signal } from '@angular/core';

export interface AppStatus {
  readonly isHealthy: boolean;
  readonly message: string;
  readonly lastUpdated: Date | null;
}

const DEFAULT_STATUS: AppStatus = {
  isHealthy: true,
  message: 'Ready',
  lastUpdated: null
};

@Injectable({ providedIn: 'root' })
export class AppStatusService {
  private readonly statusSignal = signal<AppStatus>(DEFAULT_STATUS);

  readonly status = this.statusSignal.asReadonly();

  markHealthy(message: string): void {
    this.statusSignal.set({
      isHealthy: true,
      message,
      lastUpdated: new Date()
    });
  }

  markUnhealthy(message: string): void {
    this.statusSignal.set({
      isHealthy: false,
      message,
      lastUpdated: new Date()
    });
  }
}
