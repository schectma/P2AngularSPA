import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import type { GeoLocation } from '../../core/models/location.model';
import { SavedCitiesService } from '../../core/services/saved-cities.service';
import { AuthService } from '../auth/services/auth.service';
import { SearchService } from './services/search.service';
import { LocationResults } from './location-results/location-results';

@Component({
  selector: 'app-search',
  imports: [LocationResults],
  providers: [SearchService],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './search.html',
  styleUrl: './search.css',
})
export class Search {
  protected readonly searchService = inject(SearchService);
  protected readonly auth = inject(AuthService);
  private readonly savedCities = inject(SavedCitiesService);

  protected readonly saveMessage = signal('');

  protected saveLocation(location: GeoLocation): void {
    if (this.savedCities.isSaved(location.id)) {
      this.saveMessage.set(`${location.name} is already saved.`);
      return;
    }
    this.savedCities.add(location);
    this.saveMessage.set(
      this.savedCities.storageError() || `Saved ${location.name} to your dashboard.`,
    );
  }
}
