import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-search-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-labelledby="search-title">
      <h1 id="search-title">Search weather</h1>
      <p>Weather search will be available here.</p>
    </section>
  `,
})
export class SearchPage {}
