import { signal } from '@angular/core';
import { of } from 'rxjs';
import { vi } from 'vitest';
import type { OpenMeteoService } from '../../core/services/open-meteo.service';
import type { User } from '../auth/models/auth.model';
import type { AuthService } from '../auth/services/auth.service';

export function createDashboardAuthStub() {
  return {
    currentUser: signal<User | null>({ username: 'demo' }),
  } satisfies Pick<AuthService, 'currentUser'>;
}

export function createDashboardWeatherStub() {
  return {
    getCurrentConditions: vi
      .fn<OpenMeteoService['getCurrentConditions']>()
      .mockReturnValue(of(undefined)),
  };
}
