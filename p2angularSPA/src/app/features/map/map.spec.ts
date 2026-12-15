import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Observable, Subject, of, throwError } from 'rxjs';
import type { GridPoint, PrecipitationGrid } from '../../core/models/precipitation-grid.model';
import { MOCK_LOCATIONS } from '../../core/mocks/location.mock';
import { PrecipitationGridService } from '../../core/services/precipitation-grid.service';
import { SavedCitiesService } from '../../core/services/saved-cities.service';
import { PrecipitationMap } from './map';
import { vi } from 'vitest';

const city = MOCK_LOCATIONS[0];

function makeGrid(precipitation: number, centerPeak = precipitation): PrecipitationGrid {
  return {
    times: Array.from(
      { length: 12 },
      (_, hour) => `2026-12-14T${String(hour).padStart(2, '0')}:00`,
    ),
    cells: Array.from({ length: 12 }, (_, hour) =>
      Array.from({ length: 11 }, (_, row) =>
        Array.from({ length: 11 }, (_, column) => ({
          latitude: city.latitude,
          longitude: city.longitude,
          precipitation: row === 5 && column === 5 && hour === 11 ? centerPeak : precipitation,
          temperature: 40,
        })),
      ),
    ),
  };
}

describe('PrecipitationMap', () => {
  let getGrid: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    getGrid = vi.fn((_points: GridPoint[][]): Observable<PrecipitationGrid | undefined> =>
      of(makeGrid(0.02)),
    );

    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'map/:id', component: PrecipitationMap }]),
        { provide: SavedCitiesService, useValue: { cities: signal([city]) } },
        { provide: PrecipitationGridService, useValue: { getGrid } },
      ],
    });
  });

  async function openCity(id: number): Promise<HTMLElement> {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/map/' + id, PrecipitationMap);
    await harness.fixture.whenStable();
    harness.detectChanges();
    return harness.routeNativeElement as HTMLElement;
  }

  it('loads a saved city, maps its next 12 hours, and exposes the same values in a table', async () => {
    const page = await openCity(city.id);

    expect(page.querySelector('h1')?.textContent).toContain(city.name);
    expect(page.textContent).toContain('Precipitation forecast · next 12 hours');
    expect(page.textContent).toContain('Forecast, not live radar');
    expect(page.querySelector('.back')?.textContent).toContain('Back to Dashboard');
    expect(page.querySelectorAll('.map-cell')).toHaveLength(121);
    expect(page.querySelector('.city-marker')).not.toBeNull();
    expect(page.querySelectorAll('tbody td')).toHaveLength(121);
    expect(page.querySelector('tbody td')?.textContent).toContain('0.02 in/h');

    const points = getGrid.mock.calls[0][0] as GridPoint[][];
    expect(points).toHaveLength(11);
    expect(points.every((row) => row.length === 11)).toBe(true);
    expect(points[5][5]).toEqual({ latitude: city.latitude, longitude: city.longitude });
  });

  it('keeps the map, tooltip, table and legend in sync without requesting another grid', async () => {
    getGrid.mockReturnValue(of(makeGrid(0, 0.35)));
    const page = await openCity(city.id);
    const cell = page.querySelector<HTMLElement>('.city-cell')!;
    const slider = page.querySelector<HTMLInputElement>('input[type=range]')!;
    expect(page.querySelector('.city-value')?.textContent).toContain('0.00 in/h');
    expect(page.querySelector('.dry-message')).toBeNull();
    expect(page.querySelector('.map-summary')?.textContent).toContain('Dec 14, 12:00 AM');
    slider.value = '11';
    slider.dispatchEvent(new Event('input'));
    TestBed.tick();
    expect(cell.style.backgroundColor).toBe('rgb(220, 38, 38)');
    expect(cell.title).toContain('0.35 in/h');
    expect(page.querySelector('.city-value')?.textContent).toContain('0.35 in/h');
    expect(page.querySelector('.summary')?.textContent).toContain('0.35 in/h');
    expect(page.querySelector('caption')?.textContent).toContain('Dec 14, 11:00 AM');

    page.querySelectorAll<HTMLButtonElement>('.layers button')[1].click();
    TestBed.tick();
    expect(cell.style.backgroundColor).toBe('rgb(76, 153, 219)');
    expect(cell.title).toContain('40 °F');
    expect(page.querySelector('.city-value')?.textContent).toContain('40 °F');
    expect(page.querySelector('caption')?.textContent).toContain('Temperature');
    expect(page.querySelector('.bands')).not.toBeNull();
    expect(page.textContent).not.toContain('in/h');
    expect(getGrid).toHaveBeenCalledTimes(1);
  });

  it('shows loading while the forecast request is pending', async () => {
    const pending = new Subject<PrecipitationGrid | undefined>();
    getGrid.mockReturnValue(pending);

    const page = await openCity(city.id);

    expect(page.querySelector('[role=status]')?.textContent).toContain('Loading');
    expect(page.querySelector('.map-grid')).toBeNull();
  });

  it('shows an error when the forecast request fails', async () => {
    getGrid.mockReturnValue(throwError(() => new Error('Unavailable')));

    const page = await openCity(city.id);

    expect(page.querySelector('[role=alert]')?.textContent).toContain(
      'Could not load the precipitation forecast',
    );
    expect(page.querySelector('.map-grid')).toBeNull();
  });

  it('shows a city-not-found state and skips the API request for an unsaved city', async () => {
    const page = await openCity(-1);

    expect(page.textContent).toContain('City not found');
    expect(page.querySelector('.back')?.getAttribute('href')).toBe('/dashboard');
    expect(getGrid).not.toHaveBeenCalled();
  });

  it('shows a dry map and no-precipitation message when all forecast values are zero', async () => {
    getGrid.mockReturnValue(of(makeGrid(0)));

    const page = await openCity(city.id);

    expect(page.querySelector('.dry-message')?.textContent).toContain('No precipitation expected');
    expect(page.querySelectorAll('.map-cell')).toHaveLength(121);
    expect(page.querySelector('tbody')?.textContent).toContain('0.00 in/h');
  });

  it('shows an unavailable message when the service has no usable forecast', async () => {
    getGrid.mockReturnValue(of(undefined));

    const page = await openCity(city.id);

    expect(page.querySelector('[role=alert]')?.textContent).toContain(
      'The precipitation forecast is unavailable.',
    );
  });
});
