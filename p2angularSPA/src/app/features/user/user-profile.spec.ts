import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { AuthService } from '../auth/services/auth.service';
import { UserService } from './services/user.service';
import { UserProfilePage } from './user-profile';

describe('UserProfilePage', () => {
  function render(getProfile: UserService['getProfile']) {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [UserProfilePage],
      providers: [{ provide: UserService, useValue: { getProfile } }],
    });
    TestBed.inject(AuthService).login({ username: 'demo', password: 'password' }).subscribe();
    const fixture = TestBed.createComponent(UserProfilePage);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('hides the loading message when the profile request fails', () => {
    const page = render(() => throwError(() => new Error('Request failed')));

    expect(page.querySelector('[role="status"]')).toBeNull();
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('Something went wrong');
  });

  it('shows the profile and hides the loading message once it loads', () => {
    const page = render(() =>
      of({
        id: 1,
        username: 'demo',
        firstName: 'Demo',
        lastName: 'User',
        email: 'demo@example.com',
        createdAt: new Date(0),
        updatedAt: new Date(0),
      }),
    );

    expect(page.querySelector('[role="status"]')).toBeNull();
    expect(page.querySelector('h2')?.textContent).toContain('Demo User');
  });
});
