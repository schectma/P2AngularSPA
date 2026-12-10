import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, of } from 'rxjs';
import type { Observable } from 'rxjs';
import type { GeoLocation } from '../models/location.model';
import { OpenMeteoLocationSearchService } from './open-meteo-location-search.service';

interface OpenMeteoGeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  postcodes?: string[];
  admin1?: string;
  population?: number;
}

interface OpenMeteoGeocodingResponse {
  results?: OpenMeteoGeocodingResult[] | null;
}

@Injectable({ providedIn: 'root' })
export class OpenMeteoLocationSearchHttpService extends OpenMeteoLocationSearchService {
  private readonly http = inject(HttpClient);

  searchLocations(query: string): Observable<GeoLocation[]> {
    const name = query.trim();
    if (!name) {
      return of([]);
    }

    return this.http
      .get<OpenMeteoGeocodingResponse>('https://geocoding-api.open-meteo.com/v1/search', {
        params: { name, count: 20, language: 'en' },
      })
      .pipe(
        map((response) =>
          (response.results ?? []).map((location) => ({
            id: location.id,
            name: location.name,
            latitude: location.latitude,
            longitude: location.longitude,
            country: location.country ?? '',
            postcodes: location.postcodes ?? [],
            ...(location.admin1 === undefined ? {} : { admin1: location.admin1 }),
            ...(location.population === undefined ? {} : { population: location.population }),
          })),
        ),
      );
  }
}
