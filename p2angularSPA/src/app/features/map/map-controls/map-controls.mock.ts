import { MOCK_GRID_CENTER } from '../../../core/mocks/precipitation-grid.mock';
import type { PrecipitationGrid } from '../../../core/models/precipitation-grid.model';
import { buildGrid } from '../../../shared/utils/precipitation-grid';

const points = buildGrid(MOCK_GRID_CENTER);
const times = Array.from({ length: 12 }, (_, hour) => `2026-12-14T${12 + hour}:00`);

export const MOCK_MAP_GRID: PrecipitationGrid = {
  times,
  cells: times.map((_, hour) =>
    points.map((row, y) =>
      row.map((point, x) => ({
        ...point,
        precipitation: hour === 3 && y === 7 && x === 3 ? 0.35 : 0,
        temperature: 30 + x + hour,
      })),
    ),
  ),
};
