import { HttpErrorResponse } from '@angular/common/http';
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { GeoLocation } from '../../../core/models/location.model';
import { ApiHttpError } from '../../../core/services/api-http.service';
import { OpenMeteoLocationSearchService } from '../../../core/services/open-meteo-location-search.service';

type SearchState =
  | { status: 'idle' | 'loading' }
  | { status: 'error'; message: string }
  | { status: 'loaded'; matches: GeoLocation[] };

function getSearchErrorMessage(error: unknown): string {
  const status =
    error instanceof ApiHttpError || error instanceof HttpErrorResponse ? error.status : null;
  if (status === null) {
    return 'City search failed. Please try again.';
  }
  if (status === 0) {
    return 'Unable to reach the city search service. Check your internet connection and try again.';
  }
  if (status === 429) {
    return 'Too many searches. Please wait a moment and try again.';
  }
  if (status >= 500) {
    return 'The city search service is temporarily unavailable. Please try again.';
  }
  return 'The city search service could not process your request. Check the city name and try again.';
}

@Injectable()
export class SearchService {
  private readonly locationSearch = inject(OpenMeteoLocationSearchService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly searchState = signal<SearchState>({ status: 'idle' });
  readonly state = this.searchState.asReadonly();
  private readonly searchQuery = signal('');
  readonly query = this.searchQuery.asReadonly();
  private readonly attemptedSearch = signal(false);
  readonly validationMessage = computed(() => {
    if (!this.attemptedSearch()) return '';
    const name = this.query().trim();
    if (!name) return 'Enter a city name.';
    return name.length < 2 ? 'Enter at least 2 characters.' : '';
  });
  private readonly selectedCountry = signal('');
  readonly country = this.selectedCountry.asReadonly();
  private readonly selectedSort = signal('relevance');
  readonly sort = this.selectedSort.asReadonly();

  private readonly matches = computed(() => {
    const state = this.state();
    return state.status === 'loaded' ? state.matches : [];
  });

  readonly countries = computed(() =>
    [...new Set(this.matches().map((city) => city.country))].filter(Boolean).sort(),
  );

  readonly results = computed(() => {
    const country = this.country();
    const cities = this.matches().filter((city) => !country || city.country === country);
    if (this.sort() === 'name') {
      cities.sort(
        (a, b) =>
          a.name.localeCompare(b.name) ||
          (a.admin1 ?? '').localeCompare(b.admin1 ?? '') ||
          a.country.localeCompare(b.country),
      );
    }
    if (this.sort() === 'population') {
      cities.sort((a, b) => (b.population ?? 0) - (a.population ?? 0));
    }
    return cities;
  });

  readonly totalResults = computed(() => this.matches().length);

  setQuery(query: string): void {
    this.searchQuery.set(query);
  }

  setCountry(country: string): void {
    this.selectedCountry.set(country);
  }

  setSort(sort: string): void {
    this.selectedSort.set(sort);
  }

  search(): void {
    const name = this.query().trim();
    this.attemptedSearch.set(true);
    if (this.validationMessage() || this.state().status === 'loading') return;

    this.attemptedSearch.set(false);
    // A fresh search invalidates the old result set, so drop any filter it set.
    this.selectedCountry.set('');
    this.searchState.set({ status: 'loading' });
    this.locationSearch
      .searchLocations(name)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (matches) => this.searchState.set({ status: 'loaded', matches }),
        error: (error: unknown) =>
          this.searchState.set({ status: 'error', message: getSearchErrorMessage(error) }),
      });
  }
}
