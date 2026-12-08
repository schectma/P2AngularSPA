import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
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
});
