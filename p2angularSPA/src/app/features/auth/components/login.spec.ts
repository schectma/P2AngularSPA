import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Login } from './login';
import { stubLocalStorage } from '../../../core/testing/local-storage.stub';

describe('Login', () => {
  beforeEach(() => {
    stubLocalStorage();
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  function submit(username: string, password: string) {
    const fixture = TestBed.createComponent(Login);
    fixture.componentInstance.loginForm.setValue({ username, password });
    fixture.detectChanges();
    (fixture.nativeElement as HTMLElement).querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('navigates to the dashboard after a successful login', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    submit('demo', 'password');

    expect(navigate).toHaveBeenCalledWith('/dashboard');
  });

  it('shows an error message after a failed login', () => {
    const page = submit('demo', 'wrong');

    expect(page.textContent).toContain('Invalid username or password');
  });
});
