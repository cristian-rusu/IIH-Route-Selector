import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AppStatusService } from '../../../core/services/app-status.service';
import { RuntimeSettingsService } from '../../../core/services/runtime-settings.service';
import { ApiRuntimeMode, resolveApiBaseUrl } from '../../api/config/api-base-url.strategy';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="settings-page" aria-labelledby="settings-title">
      <header>
        <h2 id="settings-title">Environment and API Settings</h2>
        <p>Control API mode, edge endpoint, and dashboard data source behavior.</p>
      </header>

      <form [formGroup]="form" (ngSubmit)="save()" novalidate>
        <label>
          Data Source
          <select formControlName="useApiDashboard">
            <option [ngValue]="false">Static dashboard spec</option>
            <option [ngValue]="true">IIH API adapters</option>
          </select>
        </label>

        <label>
          API Environment
          <select formControlName="apiMode">
            <option value="local">Local (localhost:4203)</option>
            <option value="docker">Docker (edgeappdataservice:4203)</option>
            <option value="edge">Edge route</option>
          </select>
        </label>

        <label>
          Edge Address (host or full URL)
          <input type="text" formControlName="edgeAddress" placeholder="192.168.1.50" />
        </label>

        <div class="preview">
          <strong>Resolved Base URL:</strong>
          <span>{{ resolvedBaseUrl }}</span>
        </div>

        <button type="submit" [disabled]="form.invalid">Save Settings</button>
      </form>
    </section>
  `,
  styles: `
    .settings-page {
      max-width: 720px;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    h2 {
      margin: 0;
      color: #f8fafc;
    }

    p {
      margin: 0.25rem 0 0;
      color: #a5b4c9;
    }

    form {
      display: grid;
      gap: 0.9rem;
      border: 1px solid rgb(148 163 184 / 25%);
      border-radius: 0.9rem;
      padding: 1rem;
      background: rgb(15 23 42 / 60%);
    }

    label {
      display: grid;
      gap: 0.35rem;
      color: #d4deea;
      font-size: 0.85rem;
    }

    select,
    input {
      border-radius: 0.5rem;
      border: 1px solid rgb(148 163 184 / 35%);
      padding: 0.45rem 0.55rem;
      background: #0f172a;
      color: #e2e8f0;
    }

    .preview {
      color: #93c5fd;
      font-size: 0.82rem;
      display: grid;
      gap: 0.2rem;
      word-break: break-all;
    }

    button {
      justify-self: start;
      border-radius: 0.5rem;
      border: 1px solid rgb(56 189 248 / 50%);
      background: #0f766e;
      color: #ecfeff;
      padding: 0.4rem 0.9rem;
      cursor: pointer;
    }

    button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SettingsPageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly runtimeSettings = inject(RuntimeSettingsService);
  private readonly appStatusService = inject(AppStatusService);

  readonly form = this.formBuilder.nonNullable.group({
    useApiDashboard: [this.runtimeSettings.settings().useApiDashboard],
    apiMode: [this.runtimeSettings.settings().apiMode, [Validators.required]],
    edgeAddress: [this.runtimeSettings.settings().edgeAddress]
  });

  get resolvedBaseUrl(): string {
    const rawValue = this.form.getRawValue();
    return resolveApiBaseUrl(rawValue.apiMode as ApiRuntimeMode, rawValue.edgeAddress);
  }

  save(): void {
    const rawValue = this.form.getRawValue();
    this.runtimeSettings.updateSettings({
      useApiDashboard: rawValue.useApiDashboard,
      apiMode: rawValue.apiMode as ApiRuntimeMode,
      edgeAddress: rawValue.edgeAddress
    });
    this.appStatusService.markHealthy('Runtime settings saved.');
  }
}
