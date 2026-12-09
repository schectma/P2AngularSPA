import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SavedCitiesService } from '../../core/services/saved-cities.service';
import { stubLocalStorage } from '../../core/testing/local-storage.stub';
import { AuthService } from '../auth/services/auth.service';
import { Dashboard } from './dashboard';

const BOSTON = {
  id: 1,
  name: 'Boston',
  country: 'United States',
  latitude: 42.36,
  longitude: -71.06,
  postcodes: [],
};

describe('Dashboard', () => {
  beforeEach(() => {
    stubLocalStorage();
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(AuthService).login({ username: 'demo', password: 'password' }).subscribe();
  });

  it('shows an empty state and links to Search before cities are supplied', () => {
    const fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;

    expect(page.textContent).toContain('No saved cities yet.');
    expect(page.querySelector('a')?.getAttribute('href')).toBe('/search');
  });

  it('shows a saved city with a details link and no weather yet', () => {
    TestBed.inject(SavedCitiesService).add(BOSTON);
    const fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();
    const card = fixture.nativeElement.querySelector('li') as HTMLLIElement;

    expect(card.textContent).toContain('Boston');
    expect(card.textContent).toContain('Weather unavailable');
    expect(card.querySelector('a')?.getAttribute('href')).toContain('/forecast/1?city=Boston');
  });

  it('removes a saved city', () => {
    TestBed.inject(SavedCitiesService).add(BOSTON);
    const fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;

    page.querySelector<HTMLButtonElement>('li button.remove')!.click();
    fixture.detectChanges();

    expect(page.querySelector('li')).toBeNull();
    expect(page.textContent).toContain('No saved cities yet.');
    expect(TestBed.inject(SavedCitiesService).cities()).toEqual([]);
  });
});
