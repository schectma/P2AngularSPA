import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import type { GeoLocation } from '../../core/models/location.model';
import { OpenMeteoService } from '../../core/services/open-meteo.service';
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
