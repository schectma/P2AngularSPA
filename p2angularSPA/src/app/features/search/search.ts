import { HttpClient } from '@angular/common/http';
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
import { LocationResults } from './location-results/location-results';

type CityMatch = Omit<GeoLocation, 'postcodes'> & {
  postcodes?: string[];
  population?: number;
};

type SearchState =
  { status: 'idle' | 'loading' | 'error' } | { status: 'loaded'; matches: CityMatch[] };

@Component({
  selector: 'app-search',
  imports: [LocationResults],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './search.html',
  styleUrl: './search.css',
})
export class Search {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly state = signal<SearchState>({ status: 'idle' });
  protected readonly query = signal('');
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
      cities.sort((a, b) => a.name.localeCompare(b.name));
    }
    if (this.sort() === 'population') {
      cities.sort((a, b) => (b.population ?? 0) - (a.population ?? 0));
    }
    return cities.map((city) => ({ ...city, postcodes: city.postcodes ?? [] }));
  });

  protected search(query: string): void {
    const name = query.trim();
    if (name.length < 2 || this.state().status === 'loading') return;

    this.country.set('');
    this.state.set({ status: 'loading' });
    this.http
      .get<{ results?: CityMatch[] }>('https://geocoding-api.open-meteo.com/v1/search', {
        params: { name, count: 20, language: 'en' },
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ results }) => this.state.set({ status: 'loaded', matches: results ?? [] }),
        error: () => this.state.set({ status: 'error' }),
      });
  }
}
