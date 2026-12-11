import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { WeatherIconName } from '../../../core/models/weather-condition.model';

// Each icon is a few stroked paths on a 24x24 grid, drawn in the text color.
const CLOUD = 'M6.5 18h11a3.5 3.5 0 0 0 0-7h-.3A5.5 5.5 0 0 0 6.3 12.1 3 3 0 0 0 6.5 18z';
const RAISED_CLOUD = 'M6.5 15h11a3.5 3.5 0 0 0 0-7h-.3A5.5 5.5 0 0 0 6.3 9.1 3 3 0 0 0 6.5 15z';
const SMALL_CLOUD = 'M10 20h8a3 3 0 0 0 0-6h-.2A4.5 4.5 0 0 0 9 14.8 2.7 2.7 0 0 0 10 20z';

const ICON_PATHS: Record<WeatherIconName, string[]> = {
  sun: [
    'M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
    'M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  ],
  moon: ['M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z'],
  'cloud-sun': [
    'M5 7a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
    'M8 2v1M3 7h1M4.5 3.5l.7.7M11.5 3.5l-.7.7',
    SMALL_CLOUD,
  ],
  'cloud-moon': ['M11.5 7.4A4.5 4.5 0 1 1 6.6 2.5 3.5 3.5 0 0 0 11.5 7.4z', SMALL_CLOUD],
  cloud: [CLOUD],
  fog: ['M4 9h16M4 13h16M6 17h12'],
  drizzle: [RAISED_CLOUD, 'M8 18v.01M12 19v.01M16 18v.01M10 21v.01M14 21v.01'],
  rain: [RAISED_CLOUD, 'M8 18l-1 3M12 18l-1 3M16 18l-1 3'],
  snow: [RAISED_CLOUD, 'M8 17.5v3M6.5 19h3M16 17.5v3M14.5 19h3M12 19.5v3M10.5 21h3'],
  thunderstorm: [RAISED_CLOUD, 'M13 15l-3 4h4l-3 4'],
};

/** Decorative weather icon; always pair it with a text label for screen readers. */
@Component({
  selector: 'app-weather-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      @for (path of paths(); track $index) {
        <path [attr.d]="path" />
      }
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      width: 1.5em;
      height: 1.5em;
    }

    svg {
      width: 100%;
      height: 100%;
    }
  `,
})
export class WeatherIcon {
  readonly name = input.required<WeatherIconName>();

  protected readonly paths = computed(() => ICON_PATHS[this.name()]);
}
