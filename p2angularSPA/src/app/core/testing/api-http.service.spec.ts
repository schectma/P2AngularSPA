import { HttpErrorResponse, HttpParams, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ApiHttpError, ApiHttpService } from '../services/api-http.service';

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

  it('passes query parameters through and returns the typed response', () => {
    let response: { result: string } | undefined;
    service
      .get<{ result: string }>('/api/search', new HttpParams().set('name', 'Boston'))
      .subscribe((value) => (response = value));

    const request = httpTestingController.expectOne(
      (req) => req.url === '/api/search' && req.params.get('name') === 'Boston',
    );
    request.flush({ result: 'ok' });

    expect(response).toEqual({ result: 'ok' });
  });

  it.each([
    { status: 400, statusText: 'Bad Request', kind: 'client' },
    { status: 429, statusText: 'Too Many Requests', kind: 'rate-limited' },
    { status: 503, statusText: 'Unavailable', kind: 'server' },
  ])(
    'classifies HTTP $status errors and preserves the original response',
    ({ status, statusText, kind }) => {
      let receivedError: unknown;
      service.get('/api/search').subscribe({ error: (error: unknown) => (receivedError = error) });

      httpTestingController.expectOne('/api/search').flush(null, { status, statusText });

      expect(receivedError).toBeInstanceOf(ApiHttpError);
      expect(receivedError).toMatchObject({
        kind,
        status,
        originalError: expect.any(HttpErrorResponse),
      });
    },
  );

  it('classifies network failures', () => {
    let receivedError: unknown;
    service.get('/api/search').subscribe({ error: (error: unknown) => (receivedError = error) });

    httpTestingController.expectOne('/api/search').error(new ProgressEvent('error'));

    expect(receivedError).toBeInstanceOf(ApiHttpError);
    expect(receivedError).toMatchObject({
      kind: 'network',
      status: 0,
      originalError: expect.any(HttpErrorResponse),
    });
  });
});
