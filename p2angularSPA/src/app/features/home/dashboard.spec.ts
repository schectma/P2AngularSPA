import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { vi } from 'vitest';
import type { CurrentConditions } from '../../core/models/current.model';
import { OpenMeteoService } from '../../core/services/open-meteo.service';
import { SavedCitiesService } from '../../core/services/saved-cities.service';
import { stubLocalStorage } from '../../core/testing/local-storage.stub';
import { AuthService } from '../auth/services/auth.service';
import { Dashboard } from './dashboard';

const BOSTON = {
  id: 1,
  name: 'Boston',
  country: 'United States',
  latitude: 42.36,
  longitude: -71.06,
  postcodes: [],
};

describe('Dashboard', () => {
  const getCurrentConditions = vi.fn<OpenMeteoService['getCurrentConditions']>();

  beforeEach(() => {
    getCurrentConditions.mockReset().mockReturnValue(of(undefined));
    stubLocalStorage();
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: OpenMeteoService, useValue: { getCurrentConditions } },
      ],
    });
    TestBed.inject(AuthService).login({ username: 'demo', password: 'password' }).subscribe();
  });

  it('shows an empty state and links to Search before cities are supplied', () => {
    const fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;

    expect(page.textContent).toContain('No saved cities yet.');
    expect(page.querySelector('a')?.getAttribute('href')).toBe('/search');
  });

  it('loads each saved city independently and displays zero degrees', async () => {
    const pending = new Subject<CurrentConditions>();
    getCurrentConditions
      .mockReturnValueOnce(pending)
      .mockReturnValueOnce(throwError(() => new Error('offline')));
    const saved = TestBed.inject(SavedCitiesService);
    saved.add(BOSTON);
    saved.add({ ...BOSTON, id: 2, name: 'Denver', latitude: 39.74, longitude: -104.99 });
    const fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();
    const [boston, denver] = fixture.nativeElement.querySelectorAll('li');
    expect(boston.textContent).toContain('Loading weather');
    expect(getCurrentConditions).toHaveBeenCalledWith(BOSTON.latitude, BOSTON.longitude);
    expect(getCurrentConditions).toHaveBeenCalledWith(39.74, -104.99);
    pending.next({
      temperature: 0,
      weatherCode: 0,
      isDay: true,
      apparentTemperature: -2,
      humidity: 60,
      precipitation: 0,
      windSpeed: 4,
    });
    pending.complete();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(boston.textContent).toContain('0 °F');
    expect(boston.textContent).toContain('Clear');
    expect(denver.textContent).toContain('Weather unavailable');
  });

  it('keeps the details link when current conditions are missing', async () => {
    TestBed.inject(SavedCitiesService).add(BOSTON);
    const fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const card = fixture.nativeElement.querySelector('li') as HTMLLIElement;

    expect(card.textContent).toContain('Boston');
    expect(card.textContent).toContain('Weather unavailable');
    expect(card.querySelector('a')?.getAttribute('href')).toContain('/forecast/1?city=Boston');
  });

  it('removes a saved city', () => {
    TestBed.inject(SavedCitiesService).add(BOSTON);
    const fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;

    page.querySelector<HTMLButtonElement>('li button.remove')!.click();
    fixture.detectChanges();

    expect(page.querySelector('li')).toBeNull();
    expect(page.textContent).toContain('No saved cities yet.');
    expect(TestBed.inject(SavedCitiesService).cities()).toEqual([]);
  });
});
