import { DatePipe, DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  linkedSignal,
  signal,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import type { Observable } from 'rxjs';
import type { ApiState } from '../../core/models/api-state.model';
import type { GeoLocation } from '../../core/models/location.model';
import type { PrecipitationGrid } from '../../core/models/precipitation-grid.model';
import { PrecipitationGridService } from '../../core/services/precipitation-grid.service';
import { SavedCitiesService } from '../../core/services/saved-cities.service';
import { ApiStatus } from '../../shared/components/api-status/api-status';
import { PrecipitationMapService } from './precipitation-map.service';

import { MapControls } from './map-controls/map-controls';
import type { MapLayer } from './map-controls/map-legend';

@Component({
  selector: 'app-precipitation-map',
  imports: [ApiStatus, DatePipe, DecimalPipe, MapControls, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './map.html',
  styleUrl: './map.css',
})
export class PrecipitationMap {
  private readonly route = inject(ActivatedRoute);
  private readonly saved = inject(SavedCitiesService);
  private readonly precipitation = inject(PrecipitationGridService);
  private readonly mapData = inject(PrecipitationMapService);
  private readonly params = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });

  protected readonly city = computed(() =>
    this.saved.cities().find((city) => city.id === Number(this.params().get('id'))),
  );

  protected readonly gridState = this.loadGrid();
  protected readonly layer = signal<MapLayer>('precipitation');
  protected readonly hour = linkedSignal({ source: this.city, computation: () => 0 });
  protected readonly metric = computed(() =>
    this.layer() === 'precipitation'
      ? { name: 'Precipitation', unit: 'in/h', digits: '1.2-3' }
      : { name: 'Temperature', unit: '°F', digits: '1.0-1' },
  );
  protected readonly cells = computed(() => {
    const rows = this.gridState().data?.cells[this.hour()];
    return rows?.length ? this.mapData.hourlyCells(rows, this.layer()) : null;
  });
  protected readonly dryForecast = computed(() =>
    this.gridState().data?.cells.every((rows) =>
      rows.every((row) => row.every((cell) => cell.precipitation === 0)),
    ),
  );

  private loadGrid() {
    return toSignal(
      toObservable(this.city).pipe(
        switchMap((city) => {
          if (!city) {
            return of<ApiState<PrecipitationGrid>>({ data: null, loading: false, error: null });
          }

          return this.requestGrid(city).pipe(
            map((grid): ApiState<PrecipitationGrid> =>
              grid
                ? { data: grid, loading: false, error: null }
                : {
                    data: null,
                    loading: false,
                    error: 'The precipitation forecast is unavailable.',
                  },
            ),
            catchError(() =>
              of<ApiState<PrecipitationGrid>>({
                data: null,
                loading: false,
                error: 'Could not load the precipitation forecast. Try again later.',
              }),
            ),
            startWith<ApiState<PrecipitationGrid>>({ data: null, loading: true, error: null }),
          );
        }),
      ),
      { initialValue: { data: null, loading: true, error: null } as ApiState<PrecipitationGrid> },
    );
  }

  private requestGrid(city: GeoLocation): Observable<PrecipitationGrid | undefined> {
    return this.precipitation.getGrid(this.mapData.pointsAroundCity(city));
  }
}
