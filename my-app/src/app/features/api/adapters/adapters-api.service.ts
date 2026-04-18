import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiHttpService } from '../http/api-http.service';
import { CreateAdapterRequestDto, CreateAdapterResponseDto, AdapterDto } from '../models/adapters.dto';
import { AdapterSummary } from '../models/adapter.model';
import { mapAdapterDto } from '../mappers/adapters.mapper';

@Injectable({ providedIn: 'root' })
export class AdaptersApiService {
  private readonly apiHttpService = inject(ApiHttpService);

  getAdapters(): Observable<readonly AdapterSummary[]> {
    return this.apiHttpService
      .get<AdapterDto[]>('/DataService/Adapters')
      .pipe(map((response) => response.map((item) => mapAdapterDto(item))));
  }

  createAdapter(dto: CreateAdapterRequestDto): Observable<AdapterSummary> {
    return this.apiHttpService
      .post<CreateAdapterRequestDto, CreateAdapterResponseDto>('/DataService/Adapters', dto)
      .pipe(map((response) => mapAdapterDto(response.adapter)));
  }
}
