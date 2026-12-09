import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { OpenMeteoLocationSearchHttpService } from '../../core/services/open-meteo-location-search-http.service';
import { OpenMeteoLocationSearchService } from '../../core/services/open-meteo-location-search.service';
import { SavedCitiesService } from '../../core/services/saved-cities.service';
import { stubLocalStorage } from '../../core/testing/local-storage.stub';
import { AuthService } from '../auth/services/auth.service';
import { Search } from './search';

const BOSTON = { id: 1, name: 'Boston', country: 'United States', latitude: 42, longitude: -71 };

describe('Search', () => {
  beforeEach(() => {
    stubLocalStorage();
    sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [Search],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: OpenMeteoLocationSearchService,
          useClass: OpenMeteoLocationSearchHttpService,
        },
      ],
    });
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  function submitBoston() {
    const fixture = TestBed.createComponent(Search);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const input = page.querySelector('input')!;
    input.value = 'Boston';
    input.dispatchEvent(new Event('input'));
    page.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();

    const request = TestBed.inject(HttpTestingController).expectOne(
      (req) =>
        req.url === 'https://geocoding-api.open-meteo.com/v1/search' &&
        req.params.get('name') === 'Boston',
    );

    return { fixture, page, request };
  }

  it.each([
    ['   ', 'Enter a city name.'],
    [' A ', 'Enter at least 2 characters.'],
  ])('validates %j before starting a search', (value, message) => {
    const fixture = TestBed.createComponent(Search);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const input = page.querySelector('input')!;

    input.value = value;
    input.dispatchEvent(new Event('input'));
    page.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();

    TestBed.inject(HttpTestingController).expectNone(() => true);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe('city-name-error');
    expect(page.querySelector('#city-name-error')?.textContent).toBe(message);

    input.value = 'Boston';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(page.querySelector('#city-name-error')).toBeNull();
  });

  it('shows loading, then renders cities returned by Open-Meteo', () => {
    const { fixture, page, request } = submitBoston();
    expect(page.querySelector('[role="status"]')?.textContent).toContain('Searching');

    request.flush({
      results: [{ id: 1, name: 'Boston', country: 'United States', latitude: 42, longitude: -71 }],
    });
    fixture.detectChanges();
    expect(page.querySelector('app-location-results li')?.textContent).toContain('Boston');
    expect(page.querySelector('[role="status"]')?.textContent).toContain('1 result');
  });

  it('keeps Save disabled while logged out', () => {
    const { fixture, page, request } = submitBoston();
    request.flush({ results: [BOSTON] });
    fixture.detectChanges();

    expect(page.querySelector<HTMLButtonElement>('app-location-results button')?.disabled).toBe(true);
  });

  it('saves a city to the dashboard list when logged in', () => {
    TestBed.inject(AuthService).login({ username: 'demo', password: 'password' }).subscribe();
    const { fixture, page, request } = submitBoston();
    request.flush({ results: [BOSTON] });
    fixture.detectChanges();
    const save = page.querySelector<HTMLButtonElement>('app-location-results button')!;

    save.click();
    fixture.detectChanges();
    expect(TestBed.inject(SavedCitiesService).cities().map((city) => city.name)).toEqual(['Boston']);
    expect(page.querySelector('.save-status')?.textContent).toBe('Saved Boston to your dashboard.');

    save.click();
    fixture.detectChanges();
    expect(TestBed.inject(SavedCitiesService).cities()).toHaveLength(1);
    expect(page.querySelector('.save-status')?.textContent).toBe('Boston is already saved.');
  });

  it('explains when Open-Meteo is temporarily unavailable', () => {
    const { fixture, page, request } = submitBoston();
    request.flush(null, { status: 503, statusText: 'Unavailable' });
    fixture.detectChanges();

    expect(page.querySelector('[role="alert"]')?.textContent).toContain('temporarily unavailable');
    expect(page.querySelector<HTMLButtonElement>('form button')?.disabled).toBe(false);
  });

  it('explains when the browser cannot reach Open-Meteo', () => {
    const { fixture, page, request } = submitBoston();
    request.error(new ProgressEvent('error'));
    fixture.detectChanges();

    expect(page.querySelector('[role="alert"]')?.textContent).toContain(
      'Check your internet connection',
    );
  });

  it('asks the user to wait when Open-Meteo rate-limits searches', () => {
    const { fixture, page, request } = submitBoston();
    request.flush(null, { status: 429, statusText: 'Too Many Requests' });
    fixture.detectChanges();

    expect(page.querySelector('[role="alert"]')?.textContent).toContain('wait a moment');
  });
});
