import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { HourlyForecast } from '../../../core/models/forecast.model';
import { WeatherIcon } from '../../../shared/components/weather-icon/weather-icon';
import { describeWeather } from '../../../shared/utils/weather-code';

/** Below this chance, precipitation is noise, so the strip leaves it out. */
const MIN_PRECIPITATION_CHANCE = 20;

/**
 * Horizontally scrolling strip of hourly conditions. Expects hours that start at
 * the current hour, so the first one is labeled "Now".
 */
@Component({
  selector: 'app-hourly-strip',
  imports: [DatePipe, DecimalPipe, WeatherIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Focusable so keyboard users can scroll the strip. -->
    <ol class="strip" tabindex="0" aria-label="Hourly forecast">
      @for (hour of rows(); track hour.time; let first = $first) {
        <li class="hour">
          <span class="time">{{ first ? 'Now' : (hour.time | date: 'h a') }}</span>
          <app-weather-icon [name]="hour.condition.icon" />
          <span class="visually-hidden">{{ hour.condition.label }}</span>
          <strong class="temp">{{ hour.temperature | number: '1.0-0' }}°</strong>
          @if (hour.showPrecipitation) {
            <span class="precipitation"
              >{{ hour.precipitationProbability }}%<span class="visually-hidden">
                chance of precipitation</span
              ></span
            >
          }
        </li>
      }
    </ol>
  `,
  styles: `
    .strip {
      /* Contains the absolutely positioned visually-hidden labels so they don't widen the page. */
      position: relative;
      display: flex;
      gap: 0.5rem;
      margin: 0;
      padding: 0.25rem 0.25rem 0.75rem;
      list-style: none;
      overflow-x: auto;
      scroll-snap-type: x mandatory;
    }

    .hour {
      display: flex;
      flex: 0 0 4.5rem;
      flex-direction: column;
      align-items: center;
      gap: 0.375rem;
      padding: 0.75rem 0.25rem;
      border: 1px solid var(--line);
      border-radius: 0.75rem;
      background: var(--surface);
      scroll-snap-align: start;
    }

    .time {
      color: var(--muted);
      font-size: 0.875rem;
      white-space: nowrap;
    }

    .temp {
      font-size: 1.125rem;
    }

    .precipitation {
      color: var(--accent);
      font-size: 0.875rem;
      font-weight: 700;
    }

    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  `,
})
export class HourlyStrip {
  readonly hours = input.required<HourlyForecast[]>();

  protected readonly rows = computed(() =>
    this.hours().map((hour) => ({
      ...hour,
      condition: describeWeather(hour.weatherCode, hour.isDay),
      showPrecipitation: hour.precipitationProbability >= MIN_PRECIPITATION_CHANCE,
    })),
  );
}
