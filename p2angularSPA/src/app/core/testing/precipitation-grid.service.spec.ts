import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ApiHttpError } from '../services/api-http.service';
import { PrecipitationGridService } from '../services/precipitation-grid.service';

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

// Made-up 2 x 2 grid: north row first, west column first.
const POINTS = [
  [
    { latitude: 42.5, longitude: -71.2 },
    { latitude: 42.5, longitude: -70.9 },
  ],
  [
    { latitude: 42.3, longitude: -71.2 },
    { latitude: 42.3, longitude: -70.9 },
  ],
];

function pointResponse(precipitation: number[], temperature: number[]) {
  return {
    hourly: {
      time: ['2026-12-14T15:00', '2026-12-14T16:00'],
      precipitation,
      temperature_2m: temperature,
    },
  };
}

describe('PrecipitationGridService', () => {
  let service: PrecipitationGridService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(PrecipitationGridService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('requests every point in one call and maps results to hour, row and column', async () => {
    const grid = firstValueFrom(service.getGrid(POINTS));
    const request = httpTestingController.expectOne(
      (req) =>
        req.url === FORECAST_URL &&
        req.params.get('latitude') === '42.5,42.5,42.3,42.3' &&
        req.params.get('longitude') === '-71.2,-70.9,-71.2,-70.9' &&
        req.params.get('hourly') === 'precipitation,temperature_2m' &&
        req.params.get('forecast_hours') === '12' &&
        req.params.get('precipitation_unit') === 'inch' &&
        req.params.get('temperature_unit') === 'fahrenheit' &&
        req.params.get('timezone') === 'auto',
    );

    // Results come back in request order: NW, NE, SW, SE.
    request.flush([
      pointResponse([0, 0.01], [40, 41]),
      pointResponse([0.02, 0.03], [42, 43]),
      pointResponse([0.1, 0.2], [38, 39]),
      pointResponse([0.35, 0.3], [36, 37]),
    ]);

    const result = (await grid)!;
    expect(result.times).toEqual(['2026-12-14T15:00', '2026-12-14T16:00']);
    expect(result.cells).toHaveLength(2);
    expect(result.cells[0][1][1]).toEqual({
      latitude: 42.3,
      longitude: -70.9,
      precipitation: 0.35,
      temperature: 36,
    });
    expect(result.cells[1][0][1]).toEqual({
      latitude: 42.5,
      longitude: -70.9,
      precipitation: 0.03,
      temperature: 43,
    });
  });

  it('accepts the single-object response Open-Meteo sends for one point', async () => {
    const grid = firstValueFrom(service.getGrid([[{ latitude: 42.36, longitude: -71.06 }]]));
    httpTestingController
      .expectOne((req) => req.url === FORECAST_URL)
      .flush(pointResponse([0.05, 0], [35, 34]));

    expect((await grid)?.cells[0][0][0].precipitation).toBe(0.05);
  });

  const dry = pointResponse([0, 0], [40, 40]);

  it.each([
    ['fewer results than points', [dry]],
    ['a result without hourly data', [dry, dry, dry, { hourly: null }]],
  ])('returns undefined for %s', async (_, body) => {
    const grid = firstValueFrom(service.getGrid(POINTS));
    httpTestingController.expectOne((req) => req.url === FORECAST_URL).flush(body);

    await expect(grid).resolves.toBeUndefined();
  });

  it('passes API failures through as ApiHttpError', async () => {
    const grid = firstValueFrom(service.getGrid(POINTS));
    httpTestingController
      .expectOne((req) => req.url === FORECAST_URL)
      .flush(null, { status: 429, statusText: 'Too Many Requests' });

    await expect(grid).rejects.toMatchObject({ kind: 'rate-limited' });
    await expect(grid).rejects.toBeInstanceOf(ApiHttpError);
  });
});
