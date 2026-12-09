import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ApiHttpError } from '../services/api-http.service';
import { OpenMeteoHttpService } from '../services/open-meteo-http.service';
import { OpenMeteoLocationSearchHttpService } from '../services/open-meteo-location-search-http.service';
import { OpenMeteoLocationSearchService } from '../services/open-meteo-location-search.service';
import { OpenMeteoService } from '../services/open-meteo.service';

describe('OpenMeteoHttpService', () => {
  let service: OpenMeteoService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: OpenMeteoService, useClass: OpenMeteoHttpService },
        {
          provide: OpenMeteoLocationSearchService,
          useClass: OpenMeteoLocationSearchHttpService,
        },
      ],
    });

    service = TestBed.inject(OpenMeteoService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('requests and maps current conditions for the given coordinates', async () => {
    const conditions = firstValueFrom(service.getCurrentConditions(47.6, -122.3));
    const request = httpTestingController.expectOne(
      (req) =>
        req.url === 'https://api.open-meteo.com/v1/forecast' &&
        req.params.get('latitude') === '47.6' &&
        req.params.get('longitude') === '-122.3' &&
        req.params.get('current') ===
          'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code',
    );

    request.flush({
      current: {
        temperature_2m: 18.4,
        apparent_temperature: 17.9,
        relative_humidity_2m: 72,
        weather_code: 3,
        precipitation: 0,
        is_day: 0,
      },
    });

    await expect(conditions).resolves.toEqual({
      temperature: 18.4,
      apparentTemperature: 17.9,
      humidity: 72,
      weatherCode: 3,
      precipitation: 0,
      isDay: false,
    });
  });

  it('returns undefined when the response has no current conditions', async () => {
    const conditions = firstValueFrom(service.getCurrentConditions(47.6, -122.3));
    httpTestingController
      .expectOne((req) => req.url === 'https://api.open-meteo.com/v1/forecast')
      .flush({ current: null });

    await expect(conditions).resolves.toBeUndefined();
  });

  it('uses the shared API error classification', () => {
    let receivedError: unknown;
    service
      .getCurrentConditions(47.6, -122.3)
      .subscribe({ error: (error: unknown) => (receivedError = error) });

    httpTestingController
      .expectOne((req) => req.url === 'https://api.open-meteo.com/v1/forecast')
      .flush(null, { status: 503, statusText: 'Unavailable' });

    expect(receivedError).toBeInstanceOf(ApiHttpError);
    expect(receivedError).toMatchObject({ kind: 'server', status: 503 });
  });
});
