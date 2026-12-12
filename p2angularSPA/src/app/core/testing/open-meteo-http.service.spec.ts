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
          'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m' &&
        req.params.get('temperature_unit') === 'fahrenheit' &&
        req.params.get('wind_speed_unit') === 'mph' &&
        req.params.get('precipitation_unit') === 'inch',
    );

    request.flush({
      current: {
        temperature_2m: 18.4,
        apparent_temperature: 17.9,
        relative_humidity_2m: 72,
        weather_code: 3,
        precipitation: 0,
        wind_speed_10m: 6.2,
        is_day: 0,
      },
    });

    await expect(conditions).resolves.toEqual({
      temperature: 18.4,
      apparentTemperature: 17.9,
      humidity: 72,
      weatherCode: 3,
      precipitation: 0,
      windSpeed: 6.2,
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

  it('requests and maps the next 24 hours and seven-day forecast conditions', async () => {
    const forecast = firstValueFrom(service.getForecast(47.6, -122.3));
    const request = httpTestingController.expectOne(
      (req) =>
        req.url === 'https://api.open-meteo.com/v1/forecast' &&
        req.params.get('latitude') === '47.6' &&
        req.params.get('longitude') === '-122.3' &&
        req.params.get('hourly') ===
          'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,precipitation_probability,precipitation,wind_speed_10m,is_day' &&
        req.params.get('daily') ===
          'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,sunrise,sunset,uv_index_max' &&
        req.params.get('forecast_hours') === '24' &&
        req.params.get('temperature_unit') === 'fahrenheit' &&
        req.params.get('wind_speed_unit') === 'mph' &&
        req.params.get('precipitation_unit') === 'inch' &&
        req.params.get('forecast_days') === '8' &&
        req.params.get('timezone') === 'auto',
    );

    request.flush({
      hourly: {
        time: ['2026-12-09T09:00'],
        temperature_2m: [8.4],
        apparent_temperature: [7.8],
        relative_humidity_2m: [72],
        weather_code: [3],
        precipitation_probability: [10],
        precipitation: [0],
        wind_speed_10m: [6.2],
        is_day: [0],
      },
      daily: {
        time: ['2026-12-09'],
        weather_code: [3],
        temperature_2m_max: [11.2],
        temperature_2m_min: [5.4],
        precipitation_probability_max: [10],
        precipitation_sum: [0],
        sunrise: ['2026-12-09T07:42'],
        sunset: ['2026-12-09T16:18'],
        uv_index_max: [1.2],
      },
    });

    await expect(forecast).resolves.toEqual({
      hourly: [
        {
          time: '2026-12-09T09:00',
          temperature: 8.4,
          apparentTemperature: 7.8,
          humidity: 72,
          weatherCode: 3,
          precipitationProbability: 10,
          precipitation: 0,
          windSpeed: 6.2,
          isDay: false,
        },
      ],
      daily: [
        {
          date: '2026-12-09',
          weatherCode: 3,
          maxTemperature: 11.2,
          minTemperature: 5.4,
          precipitationProbability: 10,
          precipitationSum: 0,
          sunrise: '2026-12-09T07:42',
          sunset: '2026-12-09T16:18',
          uvIndex: 1.2,
        },
      ],
    });
  });

  it('returns undefined when the response has no hourly or daily forecast', async () => {
    const forecast = firstValueFrom(service.getForecast(47.6, -122.3));
    httpTestingController
      .expectOne((req) => req.url === 'https://api.open-meteo.com/v1/forecast')
      .flush({ hourly: null, daily: null });

    await expect(forecast).resolves.toBeUndefined();
  });
});
