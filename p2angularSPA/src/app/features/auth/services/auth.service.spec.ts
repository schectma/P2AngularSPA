import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { AuthService, SESSION_STORAGE_KEY } from './auth.service';

describe('AuthService', () => {
  const demo = { username: 'demo', password: 'password' };

  beforeEach(() => sessionStorage.clear());

  it('logs in with the demo account and stores the session', async () => {
    const service = TestBed.inject(AuthService);

    const response = await firstValueFrom(service.login(demo));

    expect(response.user.username).toBe('demo');
    expect(service.isLoggedIn()).toBe(true);
    expect(JSON.parse(sessionStorage.getItem(SESSION_STORAGE_KEY)!)).toEqual(response.user);
  });

  it('rejects wrong credentials and stays logged out', async () => {
    const service = TestBed.inject(AuthService);

    await expect(firstValueFrom(service.login({ username: 'demo', password: 'nope' }))).rejects.toThrow(
      'Invalid username or password',
    );
    expect(service.isLoggedIn()).toBe(false);
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });

  it('fails the session check when nobody is logged in', async () => {
    await expect(firstValueFrom(TestBed.inject(AuthService).checkSession())).rejects.toThrow();
  });

  it('restores a stored session, as after a page refresh', async () => {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ id: 1, username: 'demo', name: 'Demo User' }));

    const response = await firstValueFrom(TestBed.inject(AuthService).checkSession());

    expect(response.user.username).toBe('demo');
  });

  it.each(['not json', '{"username":"demo"}', 'null'])('treats stored value %s as logged out', (stored) => {
    sessionStorage.setItem(SESSION_STORAGE_KEY, stored);

    expect(TestBed.inject(AuthService).currentUser()).toBeNull();
  });

  it('clears the session on logout', async () => {
    const service = TestBed.inject(AuthService);
    await firstValueFrom(service.login(demo));

    await firstValueFrom(service.logout());

    expect(service.currentUser()).toBeNull();
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });
});
