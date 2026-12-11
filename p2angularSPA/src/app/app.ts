import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './features/auth/services/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly forecastActive = computed(
    () =>
      this.router.lastSuccessfulNavigation()?.finalUrl?.root.children['primary']?.segments[0]
        ?.path === 'forecast',
  );

  logOut(): void {
    this.auth.logout().subscribe(() => this.router.navigate(['/login']));
  }
}
