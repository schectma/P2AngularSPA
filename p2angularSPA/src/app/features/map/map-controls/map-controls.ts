import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  model,
  signal,
} from '@angular/core';
import type { PrecipitationGrid } from '../../../core/models/precipitation-grid.model';
import { PRECIPITATION_LEVELS } from '../../../shared/utils/precipitation-grid';
import { hourSummary, TEMPERATURE_BANDS, type MapLayer } from './map-legend';

@Component({
  selector: 'app-map-controls',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './map-controls.html',
  styleUrl: './map-controls.css',
})
export class MapControls {
  readonly grid = input.required<PrecipitationGrid>();
  readonly cityName = input.required<string>();
  readonly hour = model(0);
  readonly layer = model<MapLayer>('precipitation');
  protected readonly playing = signal(false);
  protected readonly bands = TEMPERATURE_BANDS;
  protected readonly levels = PRECIPITATION_LEVELS;
  protected readonly lastHour = computed(
    () => Math.min(12, this.grid().times.length, this.grid().cells.length) - 1,
  );
  protected readonly summary = computed(() =>
    hourSummary(this.grid().cells[this.hour()] ?? [], this.layer(), this.cityName()),
  );
  protected readonly progress = computed(() => (100 * this.hour()) / Math.max(1, this.lastHour()));
  protected readonly ticks = computed(() =>
    this.grid()
      .times.slice(0, this.lastHour() + 1)
      .map((time, index) => {
        const hour = Number(time.slice(11, 13));
        const clock = `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`;
        return { clock, index };
      }),
  );
  protected readonly timeLabel = computed(() => {
    const index = this.hour();
    const tick = this.ticks()[index];
    if (!tick) return 'Time unavailable';
    const offset = index === 0 ? 'Now' : `in ${index} ${index === 1 ? 'hour' : 'hours'}`;
    return `${tick.clock} · ${offset}`;
  });

  constructor() {
    effect(() => {
      const last = this.lastHour();
      if (this.hour() > last && this.hour() !== 0) this.hour.set(Math.max(0, last));
      if (last < 1) this.playing.set(false);
    });

    effect((onCleanup) => {
      if (!this.playing()) return;
      const timer = setInterval(() => {
        if (this.playing()) this.hour.update((hour) => (hour >= this.lastHour() ? 0 : hour + 1));
      }, 1500);
      onCleanup(() => clearInterval(timer));
    });
  }

  protected togglePlayback(): void {
    this.playing.update((playing) => !playing);
  }

  protected selectHour(value: number): void {
    this.playing.set(false);
    this.hour.set(value);
  }
}
