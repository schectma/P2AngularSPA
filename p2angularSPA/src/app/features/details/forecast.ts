import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-forecast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<h1>Forecast</h1>`,
})
export class Forecast {}
