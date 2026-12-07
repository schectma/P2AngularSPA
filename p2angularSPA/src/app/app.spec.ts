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

  it('renders the app name and pending navigation in the header', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const layout = fixture.nativeElement as HTMLElement;

    expect(layout.querySelector('header .brand')?.textContent?.trim()).toBe('City Weather');
    const items = Array.from(layout.querySelectorAll<HTMLElement>('header nav > *'));
    expect(items.map((item) => item.textContent?.trim())).toEqual(['Log in', 'Search', 'Dashboard']);
    const controls = Array.from(layout.querySelectorAll<HTMLButtonElement>('header nav button'));
    expect(controls.map((control) => control.textContent?.trim())).toEqual(['Log in', 'Dashboard']);
    expect(layout.querySelector('header nav a')?.getAttribute('href')).toBe('/search');
    expect(controls.every((control) => control.disabled)).toBe(true);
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
