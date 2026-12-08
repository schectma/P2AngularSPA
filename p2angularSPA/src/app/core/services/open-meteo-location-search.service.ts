import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { GeoLocation } from '../models/location.model';

@Injectable()
export abstract class OpenMeteoLocationSearchService {
  abstract searchLocations(query: string): Observable<GeoLocation[]>;
}
