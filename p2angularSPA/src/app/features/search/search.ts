import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { GeoLocation } from '../../core/models/location.model';
import { OpenMeteoLocationSearchService } from '../../core/services/open-meteo-location-search.service';
import { SavedCitiesService } from '../../core/services/saved-cities.service';
import { AuthService } from '../auth/services/auth.service';
import { LocationResults } from './location-results/location-results';

type SearchState =
  | { status: 'idle' | 'loading' }
  | { status: 'error'; message: string }
  | { status: 'loaded'; matches: GeoLocation[] };

function getSearchErrorMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'City search failed. Please try again.';
  }
  if (error.status === 0) {
    return 'Unable to reach the city search service. Check your internet connection and try again.';
  }
  if (error.status === 429) {
    return 'Too many searches. Please wait a moment and try again.';
  }
  if (error.status >= 500) {
    return 'The city search service is temporarily unavailable. Please try again.';
  }
  return 'The city search service could not process your request. Check the city name and try again.';
}

@Component({
  selector: 'app-search',
  imports: [LocationResults],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './search.html',
  styleUrl: './search.css',
})
export class Search {
  private readonly locationSearch = inject(OpenMeteoLocationSearchService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly savedCities = inject(SavedCitiesService);
  protected readonly auth = inject(AuthService);
  protected readonly saveMessage = signal('');
  protected readonly state = signal<SearchState>({ status: 'idle' });
  protected readonly query = signal('');
  private readonly attemptedSearch = signal(false);
  protected readonly validationMessage = computed(() => {
    if (!this.attemptedSearch()) return '';
    const name = this.query().trim();
    if (!name) return 'Enter a city name.';
    return name.length < 2 ? 'Enter at least 2 characters.' : '';
  });
  protected readonly country = signal('');
  protected readonly sort = signal('relevance');
  private readonly matches = computed(() => {
    const state = this.state();
    return state.status === 'loaded' ? state.matches : [];
  });

  protected readonly countries = computed(() =>
    [...new Set(this.matches().map((city) => city.country))].filter(Boolean).sort(),
  );

  protected readonly results = computed(() => {
    const country = this.country();
    const cities = this.matches().filter((city) => !country || city.country === country);
    if (this.sort() === 'name') {
      // Many results share a name (e.g. Springfield), so break ties by region, then country.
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

  protected readonly totalResults = computed(() => this.matches().length);

  protected save(location: GeoLocation): void {
    if (this.savedCities.isSaved(location.id)) {
      this.saveMessage.set(`${location.name} is already saved.`);
      return;
    }
    this.savedCities.add(location);
    this.saveMessage.set(`Saved ${location.name} to your dashboard.`);
  }

  protected search(): void {
    const name = this.query().trim();
    this.attemptedSearch.set(true);
    if (this.validationMessage() || this.state().status === 'loading') return;

    this.attemptedSearch.set(false);
    this.country.set('');
    this.state.set({ status: 'loading' });
    this.locationSearch
      .searchLocations(name)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (matches) => this.state.set({ status: 'loaded', matches }),
        error: (error: unknown) =>
          this.state.set({ status: 'error', message: getSearchErrorMessage(error) }),
      });
  }
}
