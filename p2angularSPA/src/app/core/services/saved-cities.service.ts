import { Injectable, computed, inject, linkedSignal, signal } from '@angular/core';
import type { GeoLocation } from '../models/location.model';
import { AuthService } from '../../features/auth/services/auth.service';

export const SAVED_CITIES_KEY_PREFIX = 'city-weather.saved-cities.';

@Injectable({ providedIn: 'root' })
export class SavedCitiesService {
  private readonly auth = inject(AuthService);

  // Each user gets their own list; null while logged out so nothing is read or written.
  private readonly storageKey = computed(() => {
    const user = this.auth.currentUser();
    return user ? SAVED_CITIES_KEY_PREFIX + user.username : null;
  });

  // Reloads from storage whenever the logged-in user changes.
  private readonly saved = linkedSignal(() => readCities(this.storageKey()));

  readonly cities = this.saved.asReadonly();

  private readonly writeError = signal('');

  // Empty unless the last change could not be written to storage.
  readonly storageError = this.writeError.asReadonly();

  isSaved(id: number): boolean {
    return this.saved().some((city) => city.id === id);
  }

  add(location: GeoLocation): void {
    if (!this.isSaved(location.id)) {
      this.write([...this.saved(), location]);
    }
  }

  remove(id: number): void {
    this.write(this.saved().filter((city) => city.id !== id));
  }

  private write(cities: GeoLocation[]): void {
    const key = this.storageKey();
    if (!key) return;
    this.saved.set(cities);
    try {
      localStorage.setItem(key, JSON.stringify(cities));
      this.writeError.set('');
    } catch {
      // Storage blocked or full: the list still works for this visit, so tell the user instead of failing.
      this.writeError.set(
        'Your saved cities could not be stored in this browser, so changes will be lost when you leave.',
      );
    }
  }
}

// Storage can be edited by hand, so only well-formed entries are kept.
function readCities(key: string | null): GeoLocation[] {
  if (!key) return [];
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(value) ? value.filter(isGeoLocation) : [];
  } catch {
    return [];
  }
}

function isGeoLocation(value: unknown): value is GeoLocation {
  const city = value as GeoLocation;
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof city.id === 'number' &&
    typeof city.name === 'string' &&
    typeof city.country === 'string' &&
    typeof city.latitude === 'number' &&
    typeof city.longitude === 'number' &&
    Array.isArray(city.postcodes)
  );
}
