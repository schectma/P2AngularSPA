import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import type { HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { catchError, defer, finalize, throwError } from 'rxjs';
import type { Observable } from 'rxjs';

function getErrorMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'The request failed. Please try again.';
  }
  if (error.status === 0) {
    return 'Unable to reach the service. Check your internet connection and try again.';
  }
  if (error.status === 429) {
    return 'Too many requests. Please wait a moment and try again.';
  }
  if (error.status >= 500) {
    return 'The service is temporarily unavailable. Please try again.';
  }
  return 'The service could not process your request. Please try again.';
}

@Injectable({ providedIn: 'root' })
export class ApiHttpService {
  private readonly http = inject(HttpClient);
  private pendingRequests = 0;

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  get<T>(url: string, params?: HttpParams): Observable<T> {
    return defer(() => {
      this.pendingRequests += 1;
      this.loading.set(true);
      this.error.set(null);

      return this.http.get<T>(url, params ? { params } : {}).pipe(
        catchError((error: unknown) => {
          this.error.set(getErrorMessage(error));
          return throwError(() => error);
        }),
        finalize(() => {
          this.pendingRequests -= 1;
          this.loading.set(this.pendingRequests > 0);
        }),
      );
    });
  }
}
