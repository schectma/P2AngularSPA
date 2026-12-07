import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Search } from './search';

describe('Search', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Search],
      providers: [provideHttpClient(), provideHttpClientTesting()],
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

  it('shows a retry message when Open-Meteo fails', () => {
    const { fixture, page, request } = submitBoston();
    request.flush(null, { status: 503, statusText: 'Unavailable' });
    fixture.detectChanges();

    expect(page.querySelector('[role="alert"]')?.textContent).toContain('Try again');
    expect(page.querySelector<HTMLButtonElement>('form button')?.disabled).toBe(false);
  });
});
