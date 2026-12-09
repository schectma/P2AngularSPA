import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { CurrentConditions } from '../models/current.model';
import type { ForecastConditions } from '../models/forecast.model';
import { OpenMeteoLocationSearchService } from './open-meteo-location-search.service';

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
}
