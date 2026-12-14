import type { GridPoint } from '../models/precipitation-grid.model';

// Made-up 2 x 2 grid: north row first, west column first.
export const MOCK_GRID_POINTS = [
  [
    { latitude: 42.5, longitude: -71.2 },
    { latitude: 42.5, longitude: -70.9 },
  ],
  [
    { latitude: 42.3, longitude: -71.2 },
    { latitude: 42.3, longitude: -70.9 },
  ],
] satisfies GridPoint[][];
