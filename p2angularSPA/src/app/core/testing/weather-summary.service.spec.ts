import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of, throwError } from 'rxjs';
import { OpenMeteoService } from '../services/open-meteo.service';
import { WeatherSummaryService } from '../services/weather-summary.service';
import type { CurrentConditions } from '../models/current.model';
import type { ForecastConditions } from '../models/forecast.model';
import type { GeoLocation } from '../models/location.model';

const LOCATION: GeoLocation = {
  id: 1,
  name: 'Seattle',
  country: 'United States',
  latitude: 47.6,
  longitude: -122.3,
  postcodes: [],
};

const CURRENT: CurrentConditions = {
  temperature: 8.4,
  apparentTemperature: 7.8,
  humidity: 72,
  weatherCode: 3,
  precipitation: 0,
  windSpeed: 6.2,
  isDay: true,
};

const FORECAST: ForecastConditions = {
  hourly: [],
  daily: [],
};

const openMeteo = {
  getCurrentConditions: vi.fn(),
  getForecast: vi.fn(),
};

describe('WeatherSummaryService', () => {
  let service: WeatherSummaryService;

  beforeEach(() => {
    vi.resetAllMocks();
    openMeteo.getCurrentConditions.mockReturnValue(of(CURRENT));
    openMeteo.getForecast.mockReturnValue(of(FORECAST));

    TestBed.configureTestingModule({
      providers: [{ provide: OpenMeteoService, useValue: openMeteo }],
    });

    service = TestBed.inject(WeatherSummaryService);
  });

  it('combines current conditions and forecast for a location', async () => {
    const report = await firstValueFrom(service.getWeatherSummary(LOCATION));

    expect(report).toMatchObject({
      location: LOCATION,
      current: CURRENT,
      forecast: FORECAST,
    });
    const lastUpdated = report?.lastUpdated;
    expect(lastUpdated).toEqual(expect.any(String));
    expect(Number.isNaN(Date.parse(lastUpdated ?? ''))).toBe(false);
    expect(openMeteo.getCurrentConditions).toHaveBeenCalledWith(47.6, -122.3);
    expect(openMeteo.getForecast).toHaveBeenCalledWith(47.6, -122.3);
  });

  it.each([
    ['current data', undefined, FORECAST],
    ['forecast data', CURRENT, undefined],
  ])('returns undefined when %s is unavailable', async (_label, current, forecast) => {
    openMeteo.getCurrentConditions.mockReturnValue(of(current));
    openMeteo.getForecast.mockReturnValue(of(forecast));

    await expect(firstValueFrom(service.getWeatherSummary(LOCATION))).resolves.toBeUndefined();
  });

  it('propagates API errors to the caller', async () => {
    const error = new Error('Weather API unavailable');
    openMeteo.getForecast.mockReturnValue(throwError(() => error));

    await expect(firstValueFrom(service.getWeatherSummary(LOCATION))).rejects.toBe(error);
  });
});
