import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { computed, signal } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { OpenMeteoLocationSearchService } from './core/services/open-meteo-location-search.service';
import { OpenMeteoServiceStub } from './core/stubs/open-meteo.service.stub';
import { OpenMeteoService } from './core/services/open-meteo.service';
import { PrecipitationGridService } from './core/services/precipitation-grid.service';
import { AuthService } from './features/auth/services/auth.service';
import { AuthResponse, User } from './features/auth/models/auth.model';

class AuthServiceStub {
  currentUser = signal<User | null>(null);
  isLoggedIn = computed(() => this.currentUser() !== null);
  loggedIn = true;
  checkSession(): Observable<AuthResponse> {
    return this.loggedIn
      ? of({ user: { username: 'test-user' } })
      : throwError(() => new Error('401'));
  }
  logout(): Observable<void> {
    this.currentUser.set(null);
    return of(undefined);
  }
}

describe('routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: AuthService, useClass: AuthServiceStub },
        { provide: OpenMeteoLocationSearchService, useValue: { searchLocations: () => of([]) } },
        { provide: OpenMeteoService, useClass: OpenMeteoServiceStub },
        { provide: PrecipitationGridService, useValue: { getGrid: () => of(undefined) } },
      ],
    });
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
    ['/dashboard', 'Dashboard'],
    ['/forecast/2643743', 'Forecast'],
    ['/map/2643743', 'City not found'],
  ])('renders the page for %s', async (url, heading) => {
    expect(await headingAt(url)).toBe(heading);
  });

  it.each(['/dashboard', '/forecast/2643743', '/map/2643743'])(
    'redirects %s to login when logged out',
    async (url) => {
      (TestBed.inject(AuthService) as unknown as AuthServiceStub).loggedIn = false;
      expect(await headingAt(url)).toBe('Log in');
      expect(TestBed.inject(Router).url).toBe(`/login?returnUrl=${encodeURIComponent(url)}`);
    },
  );

  it('shows the not-found page for unknown URLs', async () => {
    expect(await headingAt('/no-such-page')).toBe('Page not found');
  });
});
