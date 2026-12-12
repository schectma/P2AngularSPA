import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { CurrentConditions } from '../models/current.model';
import { OpenMeteoLocationSearchService } from './open-meteo-location-search.service';
import { map } from 'rxjs';
import type { DailyForecast, ForecastConditions} from '../models/forecast.model';

@Injectable()
export abstract class OpenMeteoService extends OpenMeteoLocationSearchService {
  abstract getCurrentConditions(
    latitude: number,
    longitude: number,
  ): Observable<CurrentConditions | undefined>;

  abstract getForecast(
    latitude: number,
    longitude: number,
  ): Observable<ForecastConditions | undefined>;

  getNextSevenDays(
    forecast: ForecastConditions | null | undefined,
  ): DailyForecast[] {
    return forecast?.daily.slice(1,8) ?? [];
  }
}