import { signal } from '@angular/core';
import type { Observable } from 'rxjs';
import { of } from 'rxjs';
import { vi } from 'vitest';
import type { CurrentConditions } from '../../core/models/current.model';
import type { ForecastConditions } from '../../core/models/forecast.model';
import { MOCK_CURRENT_CONDITIONS } from '../../core/mocks/current.mock';
import { MOCK_FORECAST_CITY, MOCK_FORECAST_PAGE_CONDITIONS } from './forecast.mock';

export function createForecastServiceStub() {
  const current = vi.fn(
    (_latitude: number, _longitude: number): Observable<CurrentConditions | undefined> =>
      of(MOCK_CURRENT_CONDITIONS[0]),
  );
  const forecast = vi.fn(
    (_latitude: number, _longitude: number): Observable<ForecastConditions | undefined> =>
      of(MOCK_FORECAST_PAGE_CONDITIONS),
  );

  return {
    current,
    forecast,
    weather: {
      getCurrentConditions: current,
      getForecast: forecast,
      getNextSevenDays: (conditions: ForecastConditions | null | undefined) =>
        conditions?.daily.slice(1, 8) ?? [],
    },
  };
}

export function createSavedCitiesServiceStub() {
  return { cities: signal([MOCK_FORECAST_CITY]) };
}
