import { Injectable, inject } from '@angular/core';
import { forkJoin, map } from 'rxjs';
import type { Observable } from 'rxjs';
import type { GeoLocation } from '../models/location.model';
import type { WeatherSummaryReport } from '../models/weather-summary.model';
import { OpenMeteoService } from './open-meteo.service';

@Injectable({ providedIn: 'root' })
export class WeatherSummaryService {
  private readonly openMeteo = inject(OpenMeteoService);

  getWeatherSummary(location: GeoLocation): Observable<WeatherSummaryReport | undefined> {
    return forkJoin({
      current: this.openMeteo.getCurrentConditions(location.latitude, location.longitude),
      forecast: this.openMeteo.getForecast(location.latitude, location.longitude),
    }).pipe(
      map(({ current, forecast }) =>
        current && forecast
          ? {
              location,
              current,
              forecast,
              lastUpdated: new Date().toISOString(),
            }
          : undefined,
      ),
    );
  }
}
