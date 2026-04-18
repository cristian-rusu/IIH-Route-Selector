import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { DatePipe } from '@angular/common';
import { AppStatusService } from './core/services/app-status.service';
import { RuntimeSettingsService } from './core/services/runtime-settings.service';
import { APP_TITLE, APP_SUBTITLE } from './core/config/app-constants';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, DatePipe],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App {
  private readonly statusService = inject(AppStatusService);
  private readonly runtimeSettings = inject(RuntimeSettingsService);

  protected readonly title = APP_TITLE;
  protected readonly subtitle = APP_SUBTITLE;
  protected readonly status = this.statusService.status;
  protected readonly activeApiBaseUrl = computed(() => this.runtimeSettings.resolveApiBaseUrl());
}
