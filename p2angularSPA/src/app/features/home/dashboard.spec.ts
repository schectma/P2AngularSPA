import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SavedCitiesService } from '../../core/services/saved-cities.service';
import { stubLocalStorage } from '../../core/testing/local-storage.stub';
import { AuthService } from '../auth/services/auth.service';
import { Dashboard } from './dashboard';
import { MOCK_DASHBOARD_CITY } from './dashboard.mock';
import { createDashboardAuthStub } from './dashboard.stub';

describe('Dashboard', () => {
  beforeEach(() => {
    stubLocalStorage();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: createDashboardAuthStub() }],
    });
  });

  it('shows an empty state and links to Search before cities are supplied', () => {
    const fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;

    expect(page.textContent).toContain('No saved cities yet.');
    expect(page.querySelector('a')?.getAttribute('href')).toBe('/search');
  });

  it('shows a saved city with a details link and no weather yet', () => {
    TestBed.inject(SavedCitiesService).add(MOCK_DASHBOARD_CITY);
    const fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();
    const card = fixture.nativeElement.querySelector('li') as HTMLLIElement;

    expect(card.textContent).toContain('Boston');
    expect(card.textContent).toContain('Weather unavailable');
    expect(card.querySelector('a')?.getAttribute('href')).toContain('/forecast/1?city=Boston');
  });

  it('removes a saved city', () => {
    TestBed.inject(SavedCitiesService).add(MOCK_DASHBOARD_CITY);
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
