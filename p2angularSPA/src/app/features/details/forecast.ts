import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import type { ApiState } from '../../core/models/api-state.model';
import type { CurrentConditions } from '../../core/models/current.model';
import { OpenMeteoService } from '../../core/services/open-meteo.service';
import { SavedCitiesService } from '../../core/services/saved-cities.service';
import { ApiStatus } from '../../shared/components/api-status/api-status';

@Component({
  selector: 'app-forecast',
  imports: [ApiStatus, DecimalPipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './forecast.html',
  styleUrl: './forecast.css',
})
export class Forecast {
  private readonly route = inject(ActivatedRoute);
  private readonly saved = inject(SavedCitiesService);
  private readonly weather = inject(OpenMeteoService, { optional: true });
  private readonly params = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });

  protected readonly city = computed(() =>
    this.saved.cities().find((city) => city.id === Number(this.params().get('id'))),
  );

  protected readonly weatherState = toSignal(
    toObservable(this.city).pipe(
      switchMap((city) => {
        const service = this.weather;
        if (!city || !service)
          return of<ApiState<CurrentConditions>>({ data: null, loading: false, error: null });

        return service.getCurrentConditions(city.latitude, city.longitude).pipe(
          map((current): ApiState<CurrentConditions> =>
            current
              ? { data: current, loading: false, error: null }
              : { data: null, loading: false, error: 'Current conditions are unavailable.' },
          ),
          catchError(() =>
            of<ApiState<CurrentConditions>>({
              data: null,
              loading: false,
              error: 'Could not load current conditions. Try again later.',
            }),
          ),
          startWith<ApiState<CurrentConditions>>({ data: null, loading: true, error: null }),
        );
      }),
    ),
    { initialValue: { data: null, loading: true, error: null } as ApiState<CurrentConditions> },
  );

  protected conditions(code: number): string {
    if (code === 0) return 'Clear';
    if (code <= 2) return 'Partly cloudy';
    if (code === 3) return 'Overcast';
    if (code < 50) return 'Fog';
    if (code >= 95) return 'Thunderstorms';
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'Snow';
    if (code <= 57) return 'Drizzle';
    return 'Rain';
  }
}
