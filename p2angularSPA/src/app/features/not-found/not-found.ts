import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-head">
      <div>
        <div class="eyebrow">404</div>
        <h1>Page not found</h1>
      </div>
    </div>
    <p><a class="primary" routerLink="/search">Go to search</a></p>
  `,
})
export class NotFound {}
