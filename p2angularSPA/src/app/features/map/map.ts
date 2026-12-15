import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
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

interface MapCell {
  isCity: boolean;
  color: string;
}

function colorForPrecipitation(precipitation: number): string {
  if (precipitation >= 0.31) return '#244b79';
  if (precipitation >= 0.16) return '#477eaf';
  if (precipitation >= 0.04) return '#8fc2e8';
  if (precipitation > 0) return '#c8e3f6';
  return '#f0f3f7';
}

@Component({
  selector: 'app-precipitation-map',
  imports: [ApiStatus, DecimalPipe, RouterLink],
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
  protected readonly cells = computed(() => {
    const grid = this.gridState().data;
    return grid
      ? this.mapData
          .peakPrecipitationGrid(grid)
          .map((row) =>
            row.map((cell) => ({ ...cell, color: colorForPrecipitation(cell.precipitation) })),
          )
      : null;
  });
  protected readonly hasPrecipitation = computed(
    () => this.cells()?.some((row) => row.some((cell) => cell.precipitation > 0)) ?? false,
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
