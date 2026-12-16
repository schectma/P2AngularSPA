import { buildGrid, precipitationLevel } from './precipitation-grid';
import { MOCK_GRID_CENTER as boston } from '../../core/mocks/precipitation-grid.mock';

const MILES_PER_DEGREE = 69;

describe('buildGrid', () => {
  it('builds an 11 x 11 grid with the city at the center, north row and west column first', () => {
    const grid = buildGrid(boston);

    expect(grid).toHaveLength(11);
    expect(grid.every((row) => row.length === 11)).toBe(true);
    expect(grid[5][5]).toEqual(boston);
    expect(grid[0][5].latitude).toBeGreaterThan(boston.latitude);
    expect(grid[5][0].longitude).toBeLessThan(boston.longitude);
  });

  it.each([0, 42.36, 65])(
    'keeps points about 14 miles apart both ways at latitude %d',
    (latitude) => {
      const grid = buildGrid({ latitude, longitude: 10 });
      const northSouth = (grid[4][5].latitude - grid[5][5].latitude) * MILES_PER_DEGREE;
      const eastWest =
        (grid[5][6].longitude - grid[5][5].longitude) *
        MILES_PER_DEGREE *
        Math.cos((latitude * Math.PI) / 180);

      expect(northSouth).toBeCloseTo(14, 0);
      expect(eastWest).toBeCloseTo(14, 0);
    },
  );

  it('wraps longitude across the date line', () => {
    const grid = buildGrid({ latitude: 0, longitude: 179.9 });

    for (const point of grid.flat()) {
      expect(point.longitude).toBeGreaterThanOrEqual(-180);
      expect(point.longitude).toBeLessThan(180);
    }
    expect(grid[5][10].longitude).toBeLessThan(0);
  });

  it('keeps every point a valid coordinate at a pole', () => {
    const grid = buildGrid({ latitude: 90, longitude: 0 });

    for (const point of grid.flat()) {
      expect(Number.isFinite(point.latitude) && Number.isFinite(point.longitude)).toBe(true);
      expect(Math.abs(point.latitude)).toBeLessThanOrEqual(90);
      expect(Math.abs(point.longitude)).toBeLessThanOrEqual(180);
    }
  });
});

describe('precipitationLevel', () => {
  it.each([
    [0, 'None'],
    [0.01, 'Light'],
    [0.039, 'Light'],
    [0.04, 'Moderate'],
    [0.16, 'Heavy'],
    [0.3, 'Heavy'],
    [0.31, 'Very heavy'],
    [2, 'Very heavy'],
  ])('puts %d in/h in %s', (inches, label) => {
    expect(precipitationLevel(inches).label).toBe(label);
  });
});
