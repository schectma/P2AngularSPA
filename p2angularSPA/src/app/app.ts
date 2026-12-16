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

const FONT_KEY = 'city-weather.font';

function prefersDyslexicFont(): boolean {
  try {
    return localStorage.getItem(FONT_KEY) === 'dyslexic';
  } catch (error) {
    console.warn('Could not read the saved font. Using the default font.', error);
    return false;
  }
}

@Component({
  selector: 'app-root',
  host: { '[class.dark]': 'darkMode()', '[class.dyslexic-font]': 'dyslexicFont()' },
  imports: [RouterOutlet, RouterLink, RouterLinkActive, WeatherIcon],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly darkMode = signal(prefersDarkMode());
  protected readonly themeSaveFailed = signal(false);
  protected readonly dyslexicFont = signal(prefersDyslexicFont());
  protected readonly fontSaveFailed = signal(false);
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

  protected toggleFont(): void {
    this.dyslexicFont.update((enabled) => !enabled);
    try {
      localStorage.setItem(FONT_KEY, this.dyslexicFont() ? 'dyslexic' : 'default');
      this.fontSaveFailed.set(false);
    } catch (error) {
      console.warn('Could not save the font preference.', error);
      this.fontSaveFailed.set(true);
    }
  }

  logOut(): void {
    this.auth.logout().subscribe(() => this.router.navigate(['/login']));
  }
}
