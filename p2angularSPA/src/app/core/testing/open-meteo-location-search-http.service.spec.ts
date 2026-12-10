import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ApiHttpError } from '../services/api-http.service';
import { OpenMeteoLocationSearchHttpService } from '../services/open-meteo-location-search-http.service';
import { OpenMeteoLocationSearchService } from '../services/open-meteo-location-search.service';

describe('OpenMeteoLocationSearchHttpService', () => {
  let service: OpenMeteoLocationSearchService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: OpenMeteoLocationSearchService,
          useClass: OpenMeteoLocationSearchHttpService,
        },
      ],
    });

    service = TestBed.inject(OpenMeteoLocationSearchService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('requests locations and maps the response to app locations', async () => {
    const result = firstValueFrom(service.searchLocations('  London  '));
    const request = httpTestingController.expectOne(
      (req) =>
        req.url === 'https://geocoding-api.open-meteo.com/v1/search' &&
        req.params.get('name') === 'London' &&
        req.params.get('count') === '20' &&
        req.params.get('language') === 'en',
    );

    request.flush({
      results: [
        {
          id: 1,
          name: 'London',
          latitude: 51.5085,
          longitude: -0.1257,
          country: 'United Kingdom',
          admin1: 'England',
          population: 7556900,
        },
      ],
    });

    await expect(result).resolves.toEqual([
      {
        id: 1,
        name: 'London',
        latitude: 51.5085,
        longitude: -0.1257,
        country: 'United Kingdom',
        postcodes: [],
        admin1: 'England',
        population: 7556900,
      },
    ]);
  });

  it('returns an empty list without a request for a blank query', async () => {
    await expect(firstValueFrom(service.searchLocations('  '))).resolves.toEqual([]);
    httpTestingController.expectNone(
      'https://geocoding-api.open-meteo.com/v1/search',
    );
  });

  it('returns an empty list when the API has no matching results', async () => {
    const result = firstValueFrom(service.searchLocations('Nowhere'));
    httpTestingController
      .expectOne((req) => req.params.get('name') === 'Nowhere')
      .flush({ results: [] });

    await expect(result).resolves.toEqual([]);
  });

  it('classifies geocoding API errors with the shared HTTP error handling', async () => {
    const result = firstValueFrom(service.searchLocations('London'));
    httpTestingController
      .expectOne((req) => req.params.get('name') === 'London')
      .flush(null, { status: 429, statusText: 'Too Many Requests' });

    const error = await result.catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiHttpError);
    expect(error).toMatchObject({
      kind: 'rate-limited',
      status: 429,
      originalError: expect.any(HttpErrorResponse),
    });
  });
});
