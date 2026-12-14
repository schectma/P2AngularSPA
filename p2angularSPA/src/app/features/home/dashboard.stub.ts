import { signal } from '@angular/core';
import type { User } from '../auth/models/auth.model';
import type { AuthService } from '../auth/services/auth.service';

export function createDashboardAuthStub() {
  return {
    currentUser: signal<User | null>({ username: 'demo' }),
  } satisfies Pick<AuthService, 'currentUser'>;
}
