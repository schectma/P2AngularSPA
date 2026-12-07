import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';

describe('routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterOutlet],
      providers: [provideRouter(routes)],
    });
  });

  it('redirects the root path to Search', async () => {
    const harness = await RouterTestingHarness.create('/');

    expect(TestBed.inject(Router).url).toBe('/search');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Search weather');
  });

  it('loads the configured pages and a not-found page for unknown paths', async () => {
    const harness = await RouterTestingHarness.create('/dashboard');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Dashboard');

    await harness.navigateByUrl('/login');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Log in');

    await harness.navigateByUrl('/not-a-route');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Page not found');
  });
});
