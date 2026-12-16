import { HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import type { Observable } from 'rxjs';
import type { GridPoint, PrecipitationGrid } from '../models/precipitation-grid.model';
import { ApiHttpService } from './api-http.service';

interface OpenMeteoGridPointResponse {
  hourly?: {
    time: string[];
    precipitation: number[];
    temperature_2m: number[];
  } | null;
}

function hasUsableHourlyData(response: OpenMeteoGridPointResponse): boolean {
  const hourly = response.hourly;
  return Boolean(
    hourly &&
    Array.isArray(hourly.time) &&
    hourly.time.length > 0 &&
    hourly.time.every((time) => typeof time === 'string') &&
    Array.isArray(hourly.precipitation) &&
    hourly.precipitation.length === hourly.time.length &&
    hourly.precipitation.every((value) => Number.isFinite(value) && value >= 0) &&
    Array.isArray(hourly.temperature_2m) &&
    hourly.temperature_2m.length === hourly.time.length &&
    hourly.temperature_2m.every(Number.isFinite),
  );
}

@Injectable({ providedIn: 'root' })
export class PrecipitationGridService {
  private readonly api = inject(ApiHttpService);

  // shortcut: Open-Meteo doesn't document how multi-point requests count toward the
  // 10,000 calls/day free limit; worst case is one call per point, so shrink the grid if that bites.
  getGrid(points: GridPoint[][]): Observable<PrecipitationGrid | undefined> {
    const flat = points.flat();
    const params = new HttpParams()
      .set('latitude', flat.map((point) => point.latitude).join(','))
      .set('longitude', flat.map((point) => point.longitude).join(','))
      .set('hourly', 'precipitation,temperature_2m')
      .set('forecast_hours', 12)
      .set('precipitation_unit', 'inch')
      .set('temperature_unit', 'fahrenheit')
      .set('timezone', 'auto');

    return this.api
      .get<OpenMeteoGridPointResponse | OpenMeteoGridPointResponse[]>(
        'https://api.open-meteo.com/v1/forecast',
        params,
      )
      .pipe(
        map((response) => {
          // Open-Meteo returns a bare object instead of a list when only one point is sent.
          const results = Array.isArray(response) ? response : [response];
          // Results carry no point id, so they're matched to points by position.
          if (
            results.length !== flat.length ||
            results.some((result) => !hasUsableHourlyData(result))
          ) {
            return undefined;
          }

          let index = 0;
          const series = points.map((row) =>
            row.map((point) => ({ point, hourly: results[index++].hourly! })),
          );
          const times = series[0][0].hourly.time;

          return {
            times,
            cells: times.map((_, hour) =>
              series.map((row) =>
                row.map(({ point, hourly }) => ({
                  ...point,
                  precipitation: hourly.precipitation[hour],
                  temperature: hourly.temperature_2m[hour],
                })),
              ),
            ),
          };
        }),
      );
  }
}
