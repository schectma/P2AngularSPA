import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  it('shows an empty state and links to Search before cities are supplied', () => {
    const fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;

    expect(page.textContent).toContain('No saved cities yet.');
    expect(page.querySelector('a')?.getAttribute('href')).toBe('/search');
  });

  it('shows a saved city and its supplied weather', () => {
    const fixture = TestBed.createComponent(Dashboard);
    fixture.componentRef.setInput('cities', [
      {
        location: {
          id: 1,
          name: 'Boston',
          country: 'United States',
          latitude: 42.36,
          longitude: -71.06,
          postcodes: [],
        },
        temperature: '18°C',
        conditions: 'Partly cloudy',
      },
    ]);
    fixture.detectChanges();
    const card = fixture.nativeElement.querySelector('li') as HTMLLIElement;

    expect(card.textContent).toContain('Boston');
    expect(card.textContent).toContain('18°C');
    expect(card.textContent).toContain('Partly cloudy');
    expect(card.querySelector('a')?.getAttribute('href')).toContain('/forecast/1?city=Boston');
  });
});
