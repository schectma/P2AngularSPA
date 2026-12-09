import { HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import type { Observable } from 'rxjs';
import type { CurrentConditions } from '../models/current.model';
import type { GeoLocation } from '../models/location.model';
import { ApiHttpService } from './api-http.service';
import { OpenMeteoLocationSearchService } from './open-meteo-location-search.service';
import { OpenMeteoService } from './open-meteo.service';

interface OpenMeteoCurrentResponse {
  current?: {
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    weather_code: number;
    precipitation: number;
    is_day: number;
  } | null;
}

@Injectable({ providedIn: 'root' })
export class OpenMeteoHttpService extends OpenMeteoService {
  private readonly api = inject(ApiHttpService);
  private readonly locationSearch = inject(OpenMeteoLocationSearchService);

  override searchLocations(query: string): Observable<GeoLocation[]> {
    return this.locationSearch.searchLocations(query);
  }

  override getCurrentConditions(
    latitude: number,
    longitude: number,
  ): Observable<CurrentConditions | undefined> {
    const params = new HttpParams()
      .set('latitude', latitude)
      .set('longitude', longitude)
      .set(
        'current',
        'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code',
      );

    return this.api
      .get<OpenMeteoCurrentResponse>('https://api.open-meteo.com/v1/forecast', params)
      .pipe(
        map(({ current }) =>
          current
            ? {
                temperature: current.temperature_2m,
                apparentTemperature: current.apparent_temperature,
                humidity: current.relative_humidity_2m,
                weatherCode: current.weather_code,
                precipitation: current.precipitation,
                isDay: current.is_day === 1,
              }
            : undefined,
        ),
      );
  }
}
