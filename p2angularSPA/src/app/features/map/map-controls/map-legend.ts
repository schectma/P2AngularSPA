import type { GridCell, GridPoint } from '../../../core/models/precipitation-grid.model';
import { precipitationLevel } from '../../../shared/utils/precipitation-grid';

export type MapLayer = 'precipitation' | 'temperature';

// The map and legend can share the same lower bounds in Fahrenheit.
export const TEMPERATURE_BANDS = [
  { min: -Infinity, label: '<32', color: '#5559b7' },
  { min: 32, label: '32+', color: '#4c99db' },
  { min: 50, label: '50+', color: '#52c9c1' },
  { min: 65, label: '65+', color: '#f6d056' },
  { min: 80, label: '80+', color: '#f39143' },
  { min: 95, label: '95+', color: '#cd3444' },
];

function relativeLocation(point: GridPoint, center: GridPoint, city: string): string {
  // Approximate local distances using the same latitude scaling as buildGrid.
  const longitude = ((point.longitude - center.longitude + 540) % 360) - 180;
  const east = longitude * Math.cos((center.latitude * Math.PI) / 180);
  const north = point.latitude - center.latitude;
  const miles = Math.round(69 * Math.hypot(east, north));
  if (!miles) return 'in ' + city;
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const octant = Math.round(Math.atan2(east, north) / (Math.PI / 4));
  return `~${miles} mi ${directions[(octant + 8) % 8]} of ${city}`;
}

export function hourSummary(rows: GridCell[][], layer: MapLayer, city: string): string {
  const cells = rows.flat().filter((cell) => Number.isFinite(cell[layer]));
  if (!cells.length) return 'No readings available for this hour.';
  if (layer === 'temperature') {
    const values = cells.map((cell) => cell.temperature);
    const low = Math.round(Math.min(...values));
    const high = Math.round(Math.max(...values));
    return low === high ? `${low} °F across the grid` : `${low} to ${high} °F around ${city}`;
  }
  const wettest = cells.reduce((a, b) => (b.precipitation > a.precipitation ? b : a));
  if (precipitationLevel(wettest.precipitation).label === 'None') {
    return cells.length === rows.flat().length
      ? 'No precipitation expected this hour.'
      : 'No precipitation in available readings.';
  }
  const middle = rows[Math.floor(rows.length / 2)];
  const center = middle[Math.floor(middle.length / 2)];
  const rate = Number(wettest.precipitation.toFixed(3));
  return `Heaviest: ${rate} in/h, ${relativeLocation(wettest, center, city)}`;
}
