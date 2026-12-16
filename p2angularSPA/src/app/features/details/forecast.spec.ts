import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { OpenMeteoService } from '../../core/services/open-meteo.service';
import { SavedCitiesService } from '../../core/services/saved-cities.service';
import { MOCK_FORECAST_CITY, MOCK_FORECAST_PAGE_CONDITIONS } from './forecast.mock';
import { createForecastServiceStub, createSavedCitiesServiceStub } from './forecast.stub';
import { Forecast } from './forecast';

describe('Forecast', () => {
  const city = MOCK_FORECAST_CITY;
  let stubs: ReturnType<typeof createForecastServiceStub>;

  beforeEach(() => {
    stubs = createForecastServiceStub();

    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'forecast/:id', component: Forecast }]),
        { provide: SavedCitiesService, useValue: createSavedCitiesServiceStub() },
        { provide: OpenMeteoService, useValue: stubs.weather },
      ],
    });
  });

  async function openCity(id: number) {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/forecast/' + id, Forecast);
    await harness.fixture.whenStable();
    harness.detectChanges();
    return harness.routeNativeElement as HTMLElement;
  }

  it('loads a saved city by route ID and renders its current conditions', async () => {
    const page = await openCity(city.id);

    expect(stubs.current).toHaveBeenCalledWith(city.latitude, city.longitude);
    expect(page.textContent).toContain(city.name);
    expect(page.textContent).toContain('Current conditions');
    expect(page.querySelector('.temperature')?.textContent).toContain('18 °F');
    expect(page.textContent).toContain('Overcast');
    expect(page.querySelector('.condition-icon svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(page.querySelector('.high-low')?.textContent).toContain('High: 20 °F');
    expect(page.querySelector('.high-low')?.textContent).toContain('Low: 10 °F');
    expect(page.querySelector('.high-low')?.textContent).toContain('Feels like: 18 °F');
    const aspects = page.querySelector('.aspect-grid')?.textContent ?? '';
    expect(aspects).toContain('Humidity72%');
    expect(aspects).toContain('Wind6 mph');
    expect(aspects).toContain('UV index2');
    expect(aspects).toContain('Precipitation20% chance0 in');
    expect(aspects).toContain('Sunrise7:00 AM');
    expect(aspects).toContain('Sunset5:00 PM');
  });

  it('shows a message when current conditions are unavailable', async () => {
    stubs.current.mockReturnValue(of(undefined));
    const page = await openCity(city.id);

    expect(stubs.current).toHaveBeenCalledWith(city.latitude, city.longitude);
    expect(page.textContent).toContain('Current conditions are unavailable.');
    expect(page.textContent).not.toContain('Could not load current conditions');
    expect(page.querySelector('.temperature')).toBeNull();
  });

  it('shows an error when the current request fails', async () => {
    stubs.current.mockReturnValue(throwError(() => new Error('Unavailable')));
    const page = await openCity(city.id);
    expect(page.querySelector('[role=alert]')?.textContent).toContain(
      'Could not load current conditions',
    );
  });

  it('requests the forecast once for the routed city', async () => {
    await openCity(city.id);
    expect(stubs.forecast).toHaveBeenCalledOnce();
    expect(stubs.forecast).toHaveBeenCalledWith(city.latitude, city.longitude);
  });

  it('renders the hourly strip from the forecast', async () => {
    const page = await openCity(city.id);
    const hours = page.querySelectorAll('app-hourly-strip li');
    expect(page.textContent).toContain('Next 24 hours');
    expect(hours.length).toBe(MOCK_FORECAST_PAGE_CONDITIONS.hourly.length);
    expect(hours[0].textContent).toContain('Now');
  });

  it('shows a forecast error without hiding current conditions', async () => {
    stubs.forecast.mockReturnValue(throwError(() => new Error('Unavailable')));
    const page = await openCity(city.id);
    expect(page.querySelector('[role=alert]')?.textContent).toContain(
      'Could not load the forecast',
    );
    expect(page.querySelector('.temperature')).not.toBeNull();
    expect(page.querySelector('.high-low')).toBeNull();
    expect(page.querySelector('.aspect-grid')).toBeNull();
  });

  it('asks the user to choose a saved city when the route ID is unknown', async () => {
    const page = await openCity(-1);
    expect(page.textContent).toContain('Choose a saved city');
    expect(stubs.current).not.toHaveBeenCalled();
    expect(stubs.forecast).not.toHaveBeenCalled();
  });

  it('loads the daily forecast using the selected city coordinates', async () => {
    await openCity(city.id);

    expect(stubs.forecast).toHaveBeenCalledWith(city.latitude, city.longitude);
  });

  it('displays exactly seven future days and excludes today', async () => {
    const page = await openCity(city.id);

    expect(page.querySelectorAll('.daily-row')).toHaveLength(7);
    expect(page.querySelector('.daily-day')?.textContent).toContain('Tomorrow');
  });

  it('displays daily weather descriptions, temperatures, and precipitation probabilities', async () => {
    const page = await openCity(city.id);

    const firstDay = page.querySelector('.daily-row')?.textContent ?? '';

    expect(firstDay).toContain('10°F');
    expect(firstDay).toContain('20°F');
    expect(firstDay).toContain('Overcast');
    expect(firstDay).toContain('20%');
  });

  it('shows a message when the daily forecast is unavailable', async () => {
    stubs.forecast.mockReturnValue(of(undefined));

    const page = await openCity(city.id);

    expect(page.textContent).toContain('The forecast is unavailable.');
  });

  it('shows an empty message when no daily forecast entries are returned', async () => {
    stubs.forecast.mockReturnValue(
      of({
        hourly: [],
        daily: [],
      }),
    );

    const page = await openCity(city.id);

    expect(page.querySelectorAll('.daily-row')).toHaveLength(0);
    expect(page.textContent).toContain('No seven-day forecast is currently available.');
  });

  it('shows an error when the daily forecast request fails', async () => {
    stubs.forecast.mockReturnValue(throwError(() => new Error('Unavailable')));

    const page = await openCity(city.id);

    expect(page.querySelector('[role=alert]')?.textContent).toContain(
      'Could not load the forecast',
    );
  });

  it('provides a map link for the selected city', async () => {
    const page = await openCity(city.id);
    const mapLink = page.querySelector<HTMLAnchorElement>('a.map-link');

    expect(mapLink).not.toBeNull();
    expect(mapLink?.getAttribute('href')).toBe(`/map/${city.id}`);
    expect(mapLink?.getAttribute('aria-label')).toBe(`View map for ${city.name}`);
  });
});
