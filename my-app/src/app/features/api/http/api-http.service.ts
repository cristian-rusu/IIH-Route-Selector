import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { RuntimeSettingsService } from '../../../core/services/runtime-settings.service';

@Injectable({ providedIn: 'root' })
export class ApiHttpService {
  private readonly httpClient = inject(HttpClient);
  private readonly runtimeSettings = inject(RuntimeSettingsService);

  get<TResponse>(path: string): Observable<TResponse> {
    return this.httpClient.get<TResponse>(this.buildUrl(path));
  }

  post<TBody, TResponse>(path: string, body: TBody): Observable<TResponse> {
    return this.httpClient.post<TResponse>(this.buildUrl(path), body);
  }

  private buildUrl(path: string): string {
    const baseUrl = this.runtimeSettings.resolveApiBaseUrl();
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return `${baseUrl}${normalizedPath}`;
  }
}
