import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import type { Signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import type { Observable } from 'rxjs';
import type { ApiState } from '../../core/models/api-state.model';
import type { CurrentConditions } from '../../core/models/current.model';
import type { ForecastConditions } from '../../core/models/forecast.model';
import type { GeoLocation } from '../../core/models/location.model';
import { OpenMeteoService } from '../../core/services/open-meteo.service';
import { SavedCitiesService } from '../../core/services/saved-cities.service';
import { ApiStatus } from '../../shared/components/api-status/api-status';
import { WeatherIcon } from '../../shared/components/weather-icon/weather-icon';
import { describeWeather } from '../../shared/utils/weather-code';
import { HourlyStrip } from './hourly-strip/hourly-strip';
import type { DailyForecast } from '../../core/models/forecast.model';


@Component({
  selector: 'app-forecast',
  imports: [ApiStatus, DecimalPipe, HourlyStrip, RouterLink, WeatherIcon],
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

  protected readonly weatherState = this.loadForCity(
    (service, city) => service.getCurrentConditions(city.latitude, city.longitude),
    'Current conditions are unavailable.',
    'Could not load current conditions. Try again later.',
  );

  /** Hourly (next 24 hours) and daily forecast, shared by the page's forecast sections. */
  protected readonly forecastState = this.loadForCity<ForecastConditions>(
    (service, city) => service.getForecast(city.latitude, city.longitude),
    'The forecast is unavailable.',
    'Could not load the forecast. Try again later.',
  );

  protected readonly today = computed(() => this.forecastState().data?.daily[0]);

  protected readonly describeWeather = describeWeather;

  protected formatTime(time: string): string {
    const [hourText, minute] = time.slice(-5).split(':');
    const hour = Number(hourText);
    const period = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;

    return `${hour12}:${minute} ${period}`;
  }

  /** Requests data for the routed city again whenever the city changes. */
  private loadForCity<T>(
    request: (service: OpenMeteoService, city: GeoLocation) => Observable<T | undefined>,
    emptyMessage: string,
    errorMessage: string,
  ): Signal<ApiState<T>> {
    return toSignal(
      toObservable(this.city).pipe(
        switchMap((city) => {
          const service = this.weather;
          if (!city || !service)
            return of<ApiState<T>>({ data: null, loading: false, error: null });

          return request(service, city).pipe(
            map((data): ApiState<T> =>
              data
                ? { data, loading: false, error: null }
                : { data: null, loading: false, error: emptyMessage },
            ),
            catchError(() => of<ApiState<T>>({ data: null, loading: false, error: errorMessage })),
            startWith<ApiState<T>>({ data: null, loading: true, error: null }),
          );
        }),
      ),
      { initialValue: { data: null, loading: true, error: null } as ApiState<T> },
    )};
  protected readonly dailyForecastState = toSignal(
    toObservable(this.city).pipe(
      switchMap((city) => {
        const service = this.weather;

        if (!city) {
          return of<ApiState<DailyForecast[]>>({
            data: null,
            loading: false,
            error: null,
          });
        }

        if (!service) {
          return of<ApiState<DailyForecast[]>>({
            data: null,
            loading: false,
            error: 'The forecast service is unavailable.',
          });
        }

        return service.getForecast(city.latitude, city.longitude).pipe(
          map((forecast): ApiState<DailyForecast[]> => {
            if (!forecast) {
              return {
                data: null,
                loading: false,
                error: 'The seven-day forecast is unavailable.',
              };
            }

            // Exclude today and keep the next seven days.
            return {
              data: forecast.daily.slice(1, 8),
              loading: false,
              error: null,
            };
          }),
          catchError(() =>
            of<ApiState<DailyForecast[]>>({
              data: null,
              loading: false,
              error:
                'Could not load the seven-day forecast. Check your connection and try again.',
            }),
          ),
          startWith<ApiState<DailyForecast[]>>({
            data: null,
            loading: true,
            error: null,
          }),
        );
      }),
    ),
    {
      initialValue: {
        data: null,
        loading: true,
        error: null,
      } as ApiState<DailyForecast[]>,
    },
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

  protected toFahrenheit(celsius: number): number {
    return (celsius * 9) / 5 + 32;
  }
  //For the next seven days forecast
  protected readonly days = computed(() => this.weather?.getNextSevenDays(this.forecastState().data) ?? []);

  private parseForecastDate(date: string): Date{
    const [year, month, day] = date.split('-').map(Number);
    return new Date(year, month - 1, day, 12);
  }

  protected dayLabel(date: string, index: number): string {
    if (index === 0) {return 'Tomorrow'};
    return this.parseForecastDate(date).toLocaleDateString(undefined, {
      weekday: 'long',
    });
  }

  // Formats the calendar date displayed underneath each day.
  protected formatDate(date: string): string {
    return this.parseForecastDate(date).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
  }
}

