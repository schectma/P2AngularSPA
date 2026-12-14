import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { AuthService, SESSION_STORAGE_KEY } from '../services/auth.service';
import { UserService } from '../../../core/services/user.service';
import { createUserStub } from '../../../core/testing/user.mock';
import { stubLocalStorage } from '../../../core/testing/local-storage.stub';

describe('AuthService', () => {
  const demo = { username: 'demo', password: 'password' };

  beforeEach(() => {
    sessionStorage.clear();
    stubLocalStorage();
  });

  it('logs in a user saved by UserService', async () => {
    const user = createUserStub();
    TestBed.inject(UserService).save(user);

    const response = await firstValueFrom(TestBed.inject(AuthService).login(user));

    expect(response.user).toEqual({ username: user.username });
  });

  it('never puts the password in the session', async () => {
    await firstValueFrom(TestBed.inject(AuthService).login(demo));

    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).not.toContain(demo.password);
  });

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

  it('fails the session check when the stored user is not a registered account', async () => {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ username: 'unknown' }));

    const service = TestBed.inject(AuthService);

    expect(service.currentUser()).toBeNull();
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
    await expect(firstValueFrom(service.checkSession())).rejects.toThrow();
  });

  it('restores a stored session, as after a page refresh', async () => {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ username: 'demo' }));

    const response = await firstValueFrom(TestBed.inject(AuthService).checkSession());

    expect(response.user.username).toBe('demo');
  });

  it.each(['not json', '{"name":"demo"}', 'null'])('treats stored value %s as logged out', (stored) => {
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
