import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { AuthService } from './features/auth/services/auth.service';

describe('routes', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  async function headingAt(url: string): Promise<string | undefined> {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    return (harness.routeNativeElement as HTMLElement).querySelector('h1')?.textContent?.trim();
  }

  it('redirects the root URL to search', async () => {
    expect(await headingAt('/')).toBe('Find a city');
    expect(TestBed.inject(Router).url).toBe('/search');
  });

  it.each([
    ['/login', 'Log in'],
    ['/search', 'Find a city'],
  ])('renders the public page for %s', async (url, heading) => {
    expect(await headingAt(url)).toBe(heading);
  });

  it.each([
    ['/dashboard', 'Dashboard'],
    ['/forecast/2643743', 'Forecast'],
  ])('renders the protected page for %s when logged in', async (url, heading) => {
    TestBed.inject(AuthService).login({ username: 'demo', password: 'password' }).subscribe();
    expect(await headingAt(url)).toBe(heading);
  });

  it.each(['/dashboard', '/forecast/2643743'])(
    'redirects %s to login when logged out',
    async (url) => {
      expect(await headingAt(url)).toBe('Log in');
      expect(TestBed.inject(Router).url).toBe('/login');
    },
  );

  it('shows the not-found page for unknown URLs', async () => {
    expect(await headingAt('/no-such-page')).toBe('Page not found');
  });
});
