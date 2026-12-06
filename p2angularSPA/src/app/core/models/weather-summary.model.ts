import type { CurrentConditions } from './current.model';
import type { ForecastConditions } from './forecast.model';
import type { GeoLocation } from './location.model';

export interface WeatherSummaryReport {
  location: GeoLocation;
  current: CurrentConditions;
  forecast: ForecastConditions;
  lastUpdated: string;
}
