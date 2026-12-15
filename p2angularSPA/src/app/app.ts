import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './features/auth/services/auth.service';
import { WeatherIcon } from './shared/components/weather-icon/weather-icon';

const THEME_KEY = 'city-weather.theme';

function prefersDarkMode(): boolean {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark';
  } catch (error) {
    console.warn('Could not read the saved theme. Using light mode.', error);
    return false;
  }
}

@Component({
  selector: 'app-root',
  host: { '[class.dark]': 'darkMode()' },
  imports: [RouterOutlet, RouterLink, RouterLinkActive, WeatherIcon],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly darkMode = signal(prefersDarkMode());
  protected readonly themeSaveFailed = signal(false);
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly forecastActive = computed(
    () =>
      this.router.lastSuccessfulNavigation()?.finalUrl?.root.children['primary']?.segments[0]
        ?.path === 'forecast',
  );

  protected toggleTheme(): void {
    this.darkMode.update((enabled) => !enabled);
    try {
      localStorage.setItem(THEME_KEY, this.darkMode() ? 'dark' : 'light');
      this.themeSaveFailed.set(false);
    } catch (error) {
      console.warn('Could not save the theme preference.', error);
      this.themeSaveFailed.set(true);
    }
  }

  logOut(): void {
    this.auth.logout().subscribe(() => this.router.navigate(['/login']));
  }
}
