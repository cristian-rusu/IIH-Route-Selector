import { InjectionToken, inject } from '@angular/core';
import { RuntimeSettingsService } from '../../../core/services/runtime-settings.service';

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => inject(RuntimeSettingsService).resolveApiBaseUrl()
});
