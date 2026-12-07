import { Injectable } from '@angular/core';
import { of } from 'rxjs';
import type { Observable } from 'rxjs';
import type { CurrentConditions } from '../models/current.model';
import type { GeoLocation } from '../models/location.model';
import { OpenMeteoService } from '../services/open-meteo.service';
import {
  stubGetCurrentConditionsByCoordinates,
} from './current.stub';
import { stubSearchLocations } from './location.stub';

@Injectable()
export class OpenMeteoServiceStub extends OpenMeteoService {
  override searchLocations(query: string): Observable<GeoLocation[]> {
    return of(stubSearchLocations(query));
  }

  override getCurrentConditions(
    latitude: number,
    longitude: number,
  ): Observable<CurrentConditions | undefined> {
    return of(stubGetCurrentConditionsByCoordinates(latitude, longitude));
  }
}
