import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AdaptersApiService } from './adapters-api.service';

describe('AdaptersApiService', () => {
  let service: AdaptersApiService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(AdaptersApiService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('maps adapters from GET response', () => {
    service.getAdapters().subscribe((response) => {
      expect(response.length).toBe(1);
      expect(response[0].name).toBe('Adapter A');
      expect(response[0].kind).toBe('opcua');
    });

    const request = httpTesting.expectOne('http://localhost:4203/DataService/Adapters');
    expect(request.request.method).toBe('GET');
    request.flush([
      {
        id: '1',
        name: 'Adapter A',
        locked: false,
        type: 'opcua'
      }
    ]);
  });
});
