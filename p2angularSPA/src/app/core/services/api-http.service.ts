import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import type { HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import type { Observable } from 'rxjs';

export type ApiHttpErrorKind = 'network' | 'rate-limited' | 'server' | 'client' | 'unknown';

export class ApiHttpError extends Error {
  override readonly name = 'ApiHttpError';

  constructor(
    readonly kind: ApiHttpErrorKind,
    readonly status: number | null,
    readonly originalError: unknown,
  ) {
    super(kind);
  }
}

function classifyError(error: unknown): ApiHttpError {
  if (error instanceof ApiHttpError) {
    return error;
  }
  if (!(error instanceof HttpErrorResponse)) {
    return new ApiHttpError('unknown', null, error);
  }

  let kind: ApiHttpErrorKind = 'unknown';
  if (error.status === 0) {
    kind = 'network';
  } else if (error.status === 429) {
    kind = 'rate-limited';
  } else if (error.status >= 500) {
    kind = 'server';
  } else if (error.status >= 400) {
    kind = 'client';
  }

  return new ApiHttpError(kind, error.status, error);
}

@Injectable({ providedIn: 'root' })
export class ApiHttpService {
  private readonly http = inject(HttpClient);

  get<T>(url: string, params?: HttpParams): Observable<T> {
    return this.http
      .get<T>(url, { params })
      .pipe(catchError((error: unknown) => throwError(() => classifyError(error))));
  }
}
