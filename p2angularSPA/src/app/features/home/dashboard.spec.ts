import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Subject, throwError } from 'rxjs';
import type { CurrentConditions } from '../../core/models/current.model';
import { OpenMeteoService } from '../../core/services/open-meteo.service';
import { SavedCitiesService } from '../../core/services/saved-cities.service';
import { stubLocalStorage } from '../../core/testing/local-storage.stub';
import { AuthService } from '../auth/services/auth.service';
import { Dashboard } from './dashboard';
import { MOCK_DASHBOARD_CITY, MOCK_DENVER, MOCK_FREEZING_CONDITIONS } from './dashboard.mock';
import { createDashboardAuthStub, createDashboardWeatherStub } from './dashboard.stub';

describe('Dashboard', () => {
  let weather: ReturnType<typeof createDashboardWeatherStub>;

  beforeEach(() => {
    weather = createDashboardWeatherStub();
    stubLocalStorage();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: createDashboardAuthStub() },
        { provide: OpenMeteoService, useValue: weather },
      ],
    });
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
    weather.getCurrentConditions
      .mockReturnValueOnce(pending)
      .mockReturnValueOnce(throwError(() => new Error('offline')));
    const saved = TestBed.inject(SavedCitiesService);
    saved.add(MOCK_DASHBOARD_CITY);
    saved.add(MOCK_DENVER);
    const fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();
    const [boston, denver] = fixture.nativeElement.querySelectorAll('li');
    expect(boston.textContent).toContain('Loading weather');
    expect(weather.getCurrentConditions).toHaveBeenCalledWith(
      MOCK_DASHBOARD_CITY.latitude,
      MOCK_DASHBOARD_CITY.longitude,
    );
    expect(weather.getCurrentConditions).toHaveBeenCalledWith(
      MOCK_DENVER.latitude,
      MOCK_DENVER.longitude,
    );
    pending.next(MOCK_FREEZING_CONDITIONS);
    pending.complete();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(boston.textContent).toContain('0 °F');
    expect(boston.textContent).toContain('Clear');
    expect(denver.textContent).toContain('Weather unavailable');
  });

  it('keeps the details link when current conditions are missing', async () => {
    TestBed.inject(SavedCitiesService).add(MOCK_DASHBOARD_CITY);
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
    TestBed.inject(SavedCitiesService).add(MOCK_DASHBOARD_CITY);
    const fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;

    page.querySelector<HTMLButtonElement>('li button.remove')!.click();
    fixture.detectChanges();

    expect(page.querySelector('li')).toBeNull();
    expect(page.textContent).toContain('No saved cities yet.');
    expect(TestBed.inject(SavedCitiesService).cities()).toEqual([]);
  });

  it('provides a map link for every saved city', () => {
    const saved = TestBed.inject(SavedCitiesService);
    saved.add(MOCK_DASHBOARD_CITY);
    saved.add(MOCK_DENVER);

    const fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    const mapLinks = page.querySelectorAll<HTMLAnchorElement>('a.map-link');

    expect(Array.from(mapLinks, (link) => link.getAttribute('href'))).toEqual([
      `/map/${MOCK_DASHBOARD_CITY.id}`,
      `/map/${MOCK_DENVER.id}`,
    ]);
  });
});
