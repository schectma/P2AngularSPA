import type { GridPoint, PrecipitationLevel } from '../../core/models/precipitation-grid.model';

const MILES_PER_DEGREE_LATITUDE = 69;

/**
 * Builds a square grid of points centered on a city: north row first, west column first.
 * Longitude steps widen with latitude so points stay about `spacingMiles` apart east to west.
 */
export function buildGrid(center: GridPoint, size = 11, spacingMiles = 14): GridPoint[][] {
  const latitudeStep = spacingMiles / MILES_PER_DEGREE_LATITUDE;
  // Floor the cosine so a city at a pole doesn't divide by zero.
  const cosine = Math.max(Math.cos((center.latitude * Math.PI) / 180), 0.01);
  const longitudeStep = latitudeStep / cosine;
  const half = (size - 1) / 2;

  return Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) => ({
      // Rows past a pole are clamped to it rather than sent to Open-Meteo as invalid latitudes.
      latitude: round(clamp(center.latitude + (half - row) * latitudeStep, -90, 90)),
      longitude: round(wrapLongitude(center.longitude + (column - half) * longitudeStep)),
    })),
  );
}

/** Lightest first, so the legend can list them in order. */
export const PRECIPITATION_LEVELS: PrecipitationLevel[] = [
  { label: 'None', min: 0, color: '#e2e8f0' },
  { label: 'Light', min: 0.001, color: '#93c5fd' },
  { label: 'Moderate', min: 0.04, color: '#3b82f6' },
  { label: 'Heavy', min: 0.16, color: '#f59e0b' },
  { label: 'Very heavy', min: 0.31, color: '#dc2626' },
];

/** Picks the level for a rate in inches per hour. */
export function precipitationLevel(inchesPerHour: number): PrecipitationLevel {
  return (
    [...PRECIPITATION_LEVELS].reverse().find((level) => inchesPerHour >= level.min) ??
    PRECIPITATION_LEVELS[0]
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Keeps longitude in -180..180 when the grid crosses the date line. */
function wrapLongitude(longitude: number): number {
  return ((((longitude + 180) % 360) + 360) % 360) - 180;
}

/** Four decimals is about 36 feet, plenty for 14-mile spacing, and keeps the request URL short. */
function round(degrees: number): number {
  return Number(degrees.toFixed(4)) + 0; // + 0 turns -0 into 0.
}
