import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SavedCitiesService } from '../../core/services/saved-cities.service';
import type { GeoLocation } from '../../core/models/location.model';

export interface SavedCityCard {
  readonly location: GeoLocation;
  readonly temperature?: string;
  readonly conditions?: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dashboard-header">
      <h1>Dashboard</h1>
      <a class="primary" routerLink="/search">+ Add city</a>
    </div>

    <section aria-labelledby="saved-cities-title">
      <h2 id="saved-cities-title">Saved cities</h2>
      @if (cities().length) {
        <ul class="responsive-grid city-grid" role="list">
          @for (city of cities(); track city.location.id) {
            <li class="card">
              <h3>{{ city.location.name }}</h3>
              <p>{{ city.location.country }}</p>
              @if (city.temperature || city.conditions) {
                @if (city.temperature) {
                  <p class="temperature">{{ city.temperature }}</p>
                }
                @if (city.conditions) {
                  <p>{{ city.conditions }}</p>
                }
              } @else {
                <p class="weather">Weather unavailable</p>
              }
              <a
                class="details-link"
                [routerLink]="['/forecast', city.location.id]"
                [queryParams]="{
                  city: city.location.name,
                  region: city.location.admin1,
                  country: city.location.country,
                }"
                [attr.aria-label]="'View details for ' + city.location.name"
                >View details <span aria-hidden="true">›</span></a
              >
              <button
                type="button"
                class="remove"
                [attr.aria-label]="'Remove ' + city.location.name"
                (click)="savedCities.remove(city.location.id)"
              >
                Remove
              </button>
            </li>
          }
        </ul>
      } @else {
        <p class="card">No saved cities yet.</p>
      }
    </section>
  `,
  styleUrl: './dashboard.css',
})
export class Dashboard {
  protected readonly savedCities = inject(SavedCitiesService);
  // Weather fields stay empty until current conditions are fetched (#85).
  readonly cities = computed<readonly SavedCityCard[]>(() =>
    this.savedCities.cities().map((location) => ({ location })),
  );
}
