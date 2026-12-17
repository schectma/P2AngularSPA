import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { GeoLocation } from '../../../core/models/location.model';

@Component({
  selector: 'app-location-results',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (locations().length) {
      <ul class="responsive-grid" aria-label="City search results" role="list">
        @for (location of locations(); track location.id) {
          <li>
            <p class="city">{{ location.name }}</p>
            <p>
              @if (location.admin1) {
                {{ location.admin1 }},
              }
              {{ location.country }}
            </p>
            <button
              class="secondary"
              type="button"
              [disabled]="!canSave()"
              [attr.aria-label]="
                'Save ' +
                location.name +
                ', ' +
                (location.admin1 ? location.admin1 + ', ' : '') +
                location.country
              "
              (click)="saveLocation.emit(location)"
            >
              Save
            </button>
          </li>
        }
      </ul>
    }
  `,
  styleUrl: './location-results.css',
})
export class LocationResults {
  readonly locations = input.required<readonly GeoLocation[]>();
  readonly canSave = input(false);
  readonly saveLocation = output<GeoLocation>();
}
