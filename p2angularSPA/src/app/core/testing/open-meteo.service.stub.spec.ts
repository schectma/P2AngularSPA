import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { MOCK_CURRENT_REPORTS } from '../mocks/current.mock';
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
});
