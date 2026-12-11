import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { MOCK_CURRENT_CONDITIONS } from '../../core/mocks/current.mock';
import { MOCK_FORECAST_CONDITIONS } from '../../core/mocks/forecast.mock';
import { MOCK_LOCATIONS } from '../../core/mocks/location.mock';
import { OpenMeteoService } from '../../core/services/open-meteo.service';
import { SavedCitiesService } from '../../core/services/saved-cities.service';
import { Forecast } from './forecast';

describe('Forecast', () => {
  const city = MOCK_LOCATIONS[0];
  const current = vi.fn();
  const forecast = vi.fn();

  beforeEach(() => {
    current.mockReset().mockReturnValue(of(MOCK_CURRENT_CONDITIONS[0]));
    forecast.mockReset().mockReturnValue(of(MOCK_FORECAST_CONDITIONS[0]));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'forecast/:id', component: Forecast }]),
        { provide: SavedCitiesService, useValue: { cities: signal([city]) } },
        {
          provide: OpenMeteoService,
          useValue: { getCurrentConditions: current, getForecast: forecast },
        },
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

    expect(current).toHaveBeenCalledWith(city.latitude, city.longitude);
    expect(page.textContent).toContain(city.name);
    expect(page.textContent).toContain('Current conditions');
    expect(page.querySelector('.temperature')?.textContent).toContain('18 °F');
    expect(page.textContent).toContain('Overcast');
    expect(page.querySelector('.condition-icon svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(page.querySelector('.high-low')?.textContent).toContain('High: 11 °F');
    expect(page.querySelector('.high-low')?.textContent).toContain('Low: 5 °F');
    expect(page.querySelector('.high-low')?.textContent).toContain('Feels like: 18 °F');
    const aspects = page.querySelector('.aspect-grid')?.textContent ?? '';
    expect(aspects).toContain('Humidity72%');
    expect(aspects).toContain('Wind6 mph');
    expect(aspects).toContain('UV index1.2');
    expect(aspects).toContain('Precipitation10% chance0 in');
    expect(aspects).toContain('Sunrise7:42 AM');
    expect(aspects).toContain('Sunset4:18 PM');
  });

  it('shows a message when current conditions are unavailable', async () => {
    current.mockReturnValue(of(undefined));
    const page = await openCity(city.id);

    expect(current).toHaveBeenCalledWith(city.latitude, city.longitude);
    expect(page.textContent).toContain('Current conditions are unavailable.');
    expect(page.textContent).not.toContain('Could not load current conditions');
    expect(page.querySelector('.temperature')).toBeNull();
  });

  it('shows an error when the current request fails', async () => {
    current.mockReturnValue(throwError(() => new Error('Unavailable')));
    const page = await openCity(city.id);
    expect(page.querySelector('[role=alert]')?.textContent).toContain(
      'Could not load current conditions',
    );
  });

  it('requests the forecast once for the routed city', async () => {
    await openCity(city.id);
    expect(forecast).toHaveBeenCalledOnce();
    expect(forecast).toHaveBeenCalledWith(city.latitude, city.longitude);
  });

  it('renders the hourly strip from the forecast', async () => {
    const page = await openCity(city.id);
    const hours = page.querySelectorAll('app-hourly-strip li');
    expect(page.textContent).toContain('Next 24 hours');
    expect(hours.length).toBe(MOCK_FORECAST_CONDITIONS[0].hourly.length);
    expect(hours[0].textContent).toContain('Now');
  });

  it('shows a forecast error without hiding current conditions', async () => {
    forecast.mockReturnValue(throwError(() => new Error('Unavailable')));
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
    expect(current).not.toHaveBeenCalled();
    expect(forecast).not.toHaveBeenCalled();
  });
});
