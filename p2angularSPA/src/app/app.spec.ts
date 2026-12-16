import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { AuthService } from './features/auth/services/auth.service';
import { stubLocalStorage } from './core/testing/local-storage.stub';

describe('App', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  beforeEach(async () => {
    sessionStorage.clear();
    stubLocalStorage();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('renders the app name and navigation links in the header', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const layout = fixture.nativeElement as HTMLElement;

    expect(layout.querySelector('header .brand')?.textContent?.trim()).toBe('City Weather');
    const links = Array.from(layout.querySelectorAll<HTMLAnchorElement>('header nav a'));
    expect(links.map((link) => [link.textContent?.trim(), link.getAttribute('href')])).toEqual([
      ['Log in', '/login'],
      ['Search', '/search'],
      ['Dashboard', '/dashboard'],
    ]);
  });

  it('swaps the Log in link for a Log out button while logged in', () => {
    TestBed.inject(AuthService).login({ username: 'demo', password: 'password' }).subscribe();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const layout = fixture.nativeElement as HTMLElement;

    expect(layout.querySelector('header nav a[href="/login"]')).toBeNull();
    const logOut = layout.querySelector<HTMLButtonElement>('header nav button');
    expect(logOut?.textContent?.trim()).toBe('Log out (demo)');

    logOut?.click();
    fixture.detectChanges();
    expect(TestBed.inject(AuthService).currentUser()).toBeNull();
    expect(navigate).toHaveBeenCalledWith(['/login']);
    expect(layout.querySelector('header nav a[href="/login"]')).toBeTruthy();
  });

  it('places the only router outlet inside the main landmark', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const layout = fixture.nativeElement as HTMLElement;

    expect(layout.querySelectorAll('router-outlet')).toHaveLength(1);
    expect(layout.querySelector('main > router-outlet')).toBeTruthy();
  });

  it('links to Open-Meteo from the footer', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const layout = fixture.nativeElement as HTMLElement;
    const credit = layout.querySelector<HTMLAnchorElement>('footer a');

    expect(credit?.textContent?.trim()).toBe('Open-Meteo');
    expect(credit?.href).toBe('https://open-meteo.com/');
  });

  it('toggles dark mode and restores the preference after reload', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const toggle = root.querySelector<HTMLButtonElement>('.theme-toggle')!;
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    toggle.click();
    fixture.detectChanges();
    expect(root.classList.contains('dark')).toBe(true);
    fixture.destroy();

    const restored = TestBed.createComponent(App);
    restored.detectChanges();
    const button = restored.nativeElement.querySelector('.theme-toggle') as HTMLButtonElement;
    expect(button.getAttribute('aria-pressed')).toBe('true');
    button.click();
    restored.detectChanges();
    expect(restored.nativeElement.classList.contains('dark')).toBe(false);
  });

  it('allows theme changes when storage is unavailable', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const blocked = () => {
      throw new Error('Storage blocked');
    };
    vi.spyOn(localStorage, 'getItem').mockImplementation(blocked);
    vi.spyOn(localStorage, 'setItem').mockImplementationOnce(blocked);
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.theme-toggle').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains('dark')).toBe(true);
    expect(warning).toHaveBeenCalledWith(expect.stringContaining('read'), expect.any(Error));
    expect(warning).toHaveBeenCalledWith(expect.stringContaining('save'), expect.any(Error));
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain(
      "couldn't save",
    );
    fixture.nativeElement.querySelector('.theme-toggle').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
  });

  it('toggles the dyslexia-friendly font and restores the preference after reload', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const toggle = root.querySelector<HTMLButtonElement>('.font-toggle')!;
    expect(toggle.getAttribute('aria-label')).toBe('Dyslexia-friendly font');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    toggle.click();
    fixture.detectChanges();
    expect(root.classList.contains('dyslexic-font')).toBe(true);
    fixture.destroy();

    const restored = TestBed.createComponent(App);
    restored.detectChanges();
    const button = restored.nativeElement.querySelector('.font-toggle') as HTMLButtonElement;
    expect(button.getAttribute('aria-pressed')).toBe('true');
    button.click();
    restored.detectChanges();
    expect(restored.nativeElement.classList.contains('dyslexic-font')).toBe(false);
  });

  it('allows font changes when storage is unavailable', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const blocked = () => {
      throw new Error('Storage blocked');
    };
    vi.spyOn(localStorage, 'getItem').mockImplementation(blocked);
    vi.spyOn(localStorage, 'setItem').mockImplementationOnce(blocked);
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.font-toggle').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains('dyslexic-font')).toBe(true);
    expect(warning).toHaveBeenCalledWith(expect.stringContaining('saved font'), expect.any(Error));
    expect(warning).toHaveBeenCalledWith(
      expect.stringContaining('save the font'),
      expect.any(Error),
    );
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain(
      'Font changed',
    );
    fixture.nativeElement.querySelector('.font-toggle').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
  });
});
