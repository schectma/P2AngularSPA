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

// Made-up mix of countries and populations, in an order no sort option produces.
// Massachusetts comes before Illinois so the name sort has to break the tie by region.
const MIXED_RESULTS = [
  { id: 10, name: 'Springvale', country: 'Australia', latitude: -38, longitude: 145 },
  {
    id: 13,
    name: 'Springfield',
    country: 'United States',
    admin1: 'Massachusetts',
    latitude: 42,
    longitude: -73,
    population: 155000,
  },
  {
    id: 12,
    name: 'Springfield Lakes',
    country: 'Australia',
    latitude: -28,
    longitude: 153,
    population: 20000,
  },
  {
    id: 11,
    name: 'Springfield',
    country: 'United States',
    admin1: 'Illinois',
    latitude: 40,
    longitude: -90,
    population: 114000,
  },
];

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

  function showMixedResults() {
    const { fixture, page, request } = submitBoston();
    request.flush({ results: MIXED_RESULTS });
    fixture.detectChanges();
    return { fixture, page };
  }

  function choose(page: HTMLElement, label: string, value: string) {
    const select = [...page.querySelectorAll('label')]
      .find((element) => element.textContent?.includes(label))!
      .querySelector('select')!;
    select.value = value;
    select.dispatchEvent(new Event('change'));
  }

  function shownCities(page: HTMLElement) {
    return [...page.querySelectorAll('app-location-results li')].map((item) =>
      item.textContent!.replace(/\s+/g, ' ').trim(),
    );
  }

  function resultCount(page: HTMLElement) {
    return page.querySelector('[role="status"]')?.textContent?.trim();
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

    expect(page.querySelector<HTMLButtonElement>('app-location-results button')?.disabled).toBe(
      true,
    );
  });

  it('saves a city to the dashboard list when logged in', () => {
    TestBed.inject(AuthService).login({ username: 'demo', password: 'password' }).subscribe();
    const { fixture, page, request } = submitBoston();
    request.flush({ results: [BOSTON] });
    fixture.detectChanges();
    const save = page.querySelector<HTMLButtonElement>('app-location-results button')!;

    save.click();
    fixture.detectChanges();
    expect(
      TestBed.inject(SavedCitiesService)
        .cities()
        .map((city) => city.name),
    ).toEqual(['Boston']);
    expect(page.querySelector('.save-status')?.textContent).toBe('Saved Boston to your dashboard.');

    save.click();
    fixture.detectChanges();
    expect(TestBed.inject(SavedCitiesService).cities()).toHaveLength(1);
    expect(page.querySelector('.save-status')?.textContent).toBe('Boston is already saved.');
  });

  it('tells the user when the saved city could not be stored', () => {
    TestBed.inject(AuthService).login({ username: 'demo', password: 'password' }).subscribe();
    const { fixture, page, request } = submitBoston();
    request.flush({ results: [BOSTON] });
    fixture.detectChanges();
    vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });

    page.querySelector<HTMLButtonElement>('app-location-results button')!.click();
    fixture.detectChanges();

    expect(page.querySelector('.save-status')?.textContent).toContain('could not be stored');
  });

  it('filters results by country and shows how many are hidden', () => {
    const { fixture, page } = showMixedResults();
    expect(resultCount(page)).toBe('4 results');

    choose(page, 'Country', 'Australia');
    fixture.detectChanges();
    const cities = shownCities(page);
    expect(cities).toHaveLength(2);
    expect(cities[0]).toContain('Springvale');
    expect(cities[1]).toContain('Springfield Lakes');
    expect(resultCount(page)).toBe('Showing 2 of 4 results');

    choose(page, 'Country', '');
    fixture.detectChanges();
    expect(shownCities(page)).toHaveLength(4);
    expect(resultCount(page)).toBe('4 results');
  });

  it('sorts results by name, then by region for cities with the same name', () => {
    const { fixture, page } = showMixedResults();

    choose(page, 'Sort by', 'name');
    fixture.detectChanges();

    const cities = shownCities(page);
    expect(cities[0]).toContain('Illinois');
    expect(cities[1]).toContain('Massachusetts');
    expect(cities[2]).toContain('Springfield Lakes');
    expect(cities[3]).toContain('Springvale');
  });

  it('sorts results by population, largest first, with unknown populations last', () => {
    const { fixture, page } = showMixedResults();

    choose(page, 'Sort by', 'population');
    fixture.detectChanges();

    const cities = shownCities(page);
    expect(cities[0]).toContain('Massachusetts');
    expect(cities[1]).toContain('Illinois');
    expect(cities[2]).toContain('Springfield Lakes');
    expect(cities[3]).toContain('Springvale');
  });

  it('clears the country filter when a new search starts', () => {
    const { fixture, page } = showMixedResults();
    choose(page, 'Country', 'Australia');
    fixture.detectChanges();

    page.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne((req) => req.params.get('name') === 'Boston')
      .flush({ results: MIXED_RESULTS });
    fixture.detectChanges();

    expect(shownCities(page)).toHaveLength(4);
    expect(resultCount(page)).toBe('4 results');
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
