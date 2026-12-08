import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { CurrentConditions } from '../models/current.model';
import type { GeoLocation } from '../models/location.model';

@Injectable()
export abstract class OpenMeteoService {
  abstract searchLocations(query: string): Observable<GeoLocation[]>;

  abstract getCurrentConditions(
    latitude: number,
    longitude: number,
  ): Observable<CurrentConditions | undefined>;
}
