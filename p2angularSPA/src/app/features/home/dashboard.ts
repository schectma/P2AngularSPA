import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import type { GeoLocation } from '../../core/models/location.model';
import { OpenMeteoService } from '../../core/services/open-meteo.service';
import { SavedCitiesService } from '../../core/services/saved-cities.service';
import { describeWeather } from '../../shared/utils/weather-code';

@Component({
  selector: 'app-city-weather',
  imports: [DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (current.isLoading()) {
      Loading weather…
    } @else if (current.hasValue()) {
      @let reading = current.value();
      <strong class="temperature">{{ reading.temperature | number: '1.0-0' }} °F</strong>
      · {{ describeWeather(reading.weatherCode, reading.isDay).label }}
    } @else {
      Weather unavailable
    }
  `,
})
export class CityWeather {
  private readonly weather = inject(OpenMeteoService);
  readonly location = input.required<GeoLocation>();
  protected readonly describeWeather = describeWeather;
  protected readonly current = rxResource({
    params: () => this.location(),
    stream: ({ params }) => this.weather.getCurrentConditions(params.latitude, params.longitude),
  });
}

@Component({
  selector: 'app-dashboard',
  imports: [CityWeather, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-head">
      <div>
        <div class="eyebrow">CITY WEATHER</div>
        <h1>Dashboard</h1>
        <p>Current conditions for the cities you care about.</p>
      </div>
      <a class="primary" routerLink="/search">+ Add city</a>
    </div>

    <section class="hero" aria-label="Featured forecast">
      @if (cities()[0]; as city) {
        <div class="hero-copy">
          <div class="hero-label"><span></span> FEATURED CITY</div>
          <h2>{{ city.name }}</h2>
          <p>{{ city.country }}</p>
        </div>
        <a
          class="hero-action"
          [routerLink]="['/forecast', city.id]"
          [queryParams]="{
            city: city.name,
            region: city.admin1,
            country: city.country,
          }"
          >View forecast ›</a
        >
      } @else {
        <div class="hero-copy">
          <div class="hero-label"><span></span> SAVED FORECASTS</div>
          <h2>Your city forecasts</h2>
          <p>Save a city to view its forecast here.</p>
        </div>
        <a class="hero-action" routerLink="/search">Find a city ›</a>
      }
    </section>
    <section class="cities" aria-labelledby="saved-cities-title">
      <h2 id="saved-cities-title">Saved cities</h2>
      @if (savedCities.storageError(); as error) {
        <p role="alert">{{ error }}</p>
      }
      @if (cities().length) {
        <ul class="responsive-grid city-grid" role="list">
          @for (city of cities(); track city.id) {
            <li class="card">
              <h3>{{ city.name }}</h3>
              <p>{{ city.country }}</p>
              <p class="weather" role="status"><app-city-weather [location]="city" /></p>
              <a
                class="details-link card-link"
                [routerLink]="['/forecast', city.id]"
                [queryParams]="{
                  city: city.name,
                  region: city.admin1,
                  country: city.country,
                }"
                [attr.aria-label]="'View details for ' + city.name"
                >View details <span aria-hidden="true">›</span></a
              >
              <button
                type="button"
                class="remove"
                [attr.aria-label]="'Remove ' + city.name"
                (click)="savedCities.remove(city.id)"
              >
                ×
              </button>
            </li>
          }
        </ul>
      } @else {
        <a class="add-tile" routerLink="/search"
          ><strong>No saved cities yet.</strong> + Add city</a
        >
      }
    </section>
  `,
  styleUrl: './dashboard.css',
})
export class Dashboard {
  protected readonly savedCities = inject(SavedCitiesService);
  readonly cities = this.savedCities.cities;
}
