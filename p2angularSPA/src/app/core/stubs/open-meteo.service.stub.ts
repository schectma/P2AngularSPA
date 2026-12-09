import { Injectable } from '@angular/core';
import { of } from 'rxjs';
import type { Observable } from 'rxjs';
import type { CurrentConditions } from '../models/current.model';
import type { ForecastConditions } from '../models/forecast.model';
import type { GeoLocation } from '../models/location.model';
import { OpenMeteoService } from '../services/open-meteo.service';
import { stubGetCurrentReports } from './current.stub';
import { stubGetForecastReports } from './forecast.stub';
import { stubGetLocations } from './location.stub';

@Injectable()
export class OpenMeteoServiceStub extends OpenMeteoService {
  override searchLocations(query: string): Observable<GeoLocation[]> {
    const normalizedQuery = query.trim().toLowerCase();
    const locations = normalizedQuery
      ? stubGetLocations().filter((location) =>
          [location.name, location.country, location.admin1]
            .filter((value): value is string => value !== undefined)
            .some((value) => value.toLowerCase().includes(normalizedQuery)),
        )
      : [];

    return of(locations);
  }

  override getCurrentConditions(
    latitude: number,
    longitude: number,
  ): Observable<CurrentConditions | undefined> {
    const report = stubGetCurrentReports().find(
      (mockReport) =>
        mockReport.location.latitude === latitude &&
        mockReport.location.longitude === longitude,
    );

    return of(report?.current);
  }

  override getForecast(
    latitude: number,
    longitude: number,
  ): Observable<ForecastConditions | undefined> {
    const report = stubGetForecastReports().find(
      (mockReport) =>
        mockReport.location.latitude === latitude &&
        mockReport.location.longitude === longitude,
    );

    return of(report?.forecast);
  }
}
