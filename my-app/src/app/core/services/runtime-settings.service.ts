import { computed, Injectable, signal } from '@angular/core';
import { ApiRuntimeMode, resolveApiBaseUrl } from '../../features/api/config/api-base-url.strategy';

const SETTINGS_STORAGE_KEY = 'edge-dashboard-runtime-settings';

export interface RuntimeSettings {
  apiMode: ApiRuntimeMode;
  edgeAddress: string;
  useApiDashboard: boolean;
}

const DEFAULT_SETTINGS: RuntimeSettings = {
  apiMode: 'local',
  edgeAddress: '',
  useApiDashboard: false
};

@Injectable({ providedIn: 'root' })
export class RuntimeSettingsService {
  private readonly settingsSignal = signal<RuntimeSettings>(this.readInitialSettings());

  readonly settings = this.settingsSignal.asReadonly();
  readonly apiMode = computed(() => this.settingsSignal().apiMode);
  readonly useApiDashboard = computed(() => this.settingsSignal().useApiDashboard);

  resolveApiBaseUrl(): string {
    const settings = this.settingsSignal();
    return resolveApiBaseUrl(settings.apiMode, settings.edgeAddress);
  }

  updateSettings(value: RuntimeSettings): void {
    this.settingsSignal.set(value);
    this.persist(value);
  }

  updatePartial(patch: Partial<RuntimeSettings>): void {
    const next = { ...this.settingsSignal(), ...patch };
    this.settingsSignal.set(next);
    this.persist(next);
  }

  private readInitialSettings(): RuntimeSettings {
    if (typeof window === 'undefined') {
      return DEFAULT_SETTINGS;
    }

    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_SETTINGS;
    }

    try {
      const parsed = JSON.parse(raw) as Partial<RuntimeSettings>;
      return {
        apiMode: parsed.apiMode ?? DEFAULT_SETTINGS.apiMode,
        edgeAddress: parsed.edgeAddress ?? DEFAULT_SETTINGS.edgeAddress,
        useApiDashboard: parsed.useApiDashboard ?? DEFAULT_SETTINGS.useApiDashboard
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  private persist(settings: RuntimeSettings): void {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  }
}
