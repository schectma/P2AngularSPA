import type { DailyForecast, ForecastConditions } from '../../core/models/forecast.model';
import { MOCK_FORECAST_CONDITIONS } from '../../core/mocks/forecast.mock';
import { MOCK_LOCATIONS } from '../../core/mocks/location.mock';

export const MOCK_FORECAST_CITY = MOCK_LOCATIONS[0];

const mockDailyForecast: DailyForecast[] = Array.from({ length: 8 }, (_, index) => ({
  date: `2026-12-${String(11 + index).padStart(2, '0')}`,
  weatherCode: 3,
  maxTemperature: 20,
  minTemperature: 10,
  precipitationProbability: 20,
  precipitationSum: 1,
  sunrise: '2026-12-11T07:00',
  sunset: '2026-12-11T17:00',
  uvIndex: 2,
}));

export const MOCK_FORECAST_PAGE_CONDITIONS: ForecastConditions = {
  hourly: MOCK_FORECAST_CONDITIONS[0].hourly,
  daily: mockDailyForecast,
};
