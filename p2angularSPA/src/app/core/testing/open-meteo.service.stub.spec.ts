import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { MOCK_CURRENT_REPORTS } from '../mocks/current.mock';
import { MOCK_FORECAST_REPORTS } from '../mocks/forecast.mock';
import { OpenMeteoServiceStub } from '../stubs/open-meteo.service.stub';
import { OpenMeteoService } from '../services/open-meteo.service';

describe('OpenMeteoServiceStub', () => {
  let service: OpenMeteoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: OpenMeteoService, useClass: OpenMeteoServiceStub }],
    });

    service = TestBed.inject(OpenMeteoService);
  });

  it('returns matching app locations as an observable', async () => {
    const locations = await firstValueFrom(service.searchLocations('London'));

    expect(locations.map((location) => location.name)).toEqual(['London']);
    expect(locations[0].postcodes).toEqual([]);
  });

  it('returns fixture conditions for coordinates as an observable', async () => {
    const location = MOCK_CURRENT_REPORTS[0].location;
    const conditions = await firstValueFrom(
      service.getCurrentConditions(location.latitude, location.longitude),
    );

    expect(conditions).toEqual(MOCK_CURRENT_REPORTS[0].current);
  });

  it('returns fixture forecast conditions for coordinates as an observable', async () => {
    const location = MOCK_FORECAST_REPORTS[0].location;
    const forecast = await firstValueFrom(
      service.getForecast(location.latitude, location.longitude),
    );

    expect(forecast).toEqual(MOCK_FORECAST_REPORTS[0].forecast);
    expect(forecast).not.toBe(MOCK_FORECAST_REPORTS[0].forecast);
  });

  it('returns undefined when no fixture forecast matches the coordinates', async () => {
    await expect(firstValueFrom(service.getForecast(0, 0))).resolves.toBeUndefined();
  });
});
