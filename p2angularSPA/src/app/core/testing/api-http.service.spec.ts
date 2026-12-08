import { HttpParams, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ApiHttpService } from '../services/api-http.service';

describe('ApiHttpService', () => {
  let service: ApiHttpService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ApiHttpService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('passes query parameters through and tracks loading until the request completes', () => {
    let response: { result: string } | undefined;
    service
      .get<{ result: string }>('/api/search', new HttpParams().set('name', 'Boston'))
      .subscribe((value) => (response = value));

    expect(service.loading()).toBe(true);
    const request = httpTestingController.expectOne(
      (req) => req.url === '/api/search' && req.params.get('name') === 'Boston',
    );
    request.flush({ result: 'ok' });

    expect(response).toEqual({ result: 'ok' });
    expect(service.loading()).toBe(false);
    expect(service.error()).toBeNull();
  });

  it('keeps loading true while any concurrent request remains pending', () => {
    service.get('/api/first').subscribe();
    service.get('/api/second').subscribe();

    httpTestingController.expectOne('/api/first').flush({});
    expect(service.loading()).toBe(true);

    httpTestingController.expectOne('/api/second').flush({});
    expect(service.loading()).toBe(false);
  });

  it('sets a shared message for failed requests and propagates the HTTP error', () => {
    let receivedError: unknown;
    service.get('/api/search').subscribe({ error: (error: unknown) => (receivedError = error) });

    httpTestingController
      .expectOne('/api/search')
      .flush(null, { status: 503, statusText: 'Unavailable' });

    expect(service.error()).toBe('The service is temporarily unavailable. Please try again.');
    expect(receivedError).toBeDefined();
    expect(service.loading()).toBe(false);
  });

  it('clears the previous error when a new request starts', () => {
    service.get('/api/search').subscribe({ error: () => undefined });
    httpTestingController
      .expectOne('/api/search')
      .flush(null, { status: 429, statusText: 'Too Many Requests' });
    expect(service.error()).toBe('Too many requests. Please wait a moment and try again.');

    service.get('/api/search').subscribe();
    expect(service.error()).toBeNull();
    httpTestingController.expectOne('/api/search').flush({});
  });
});
