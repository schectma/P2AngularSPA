import { Injectable } from '@angular/core';
import type { GeoLocation } from '../../core/models/location.model';
import type { GridPoint, PrecipitationGrid } from '../../core/models/precipitation-grid.model';

const GRID_SIZE = 11;
const GRID_SPACING_MILES = 14;
const MILES_PER_LATITUDE_DEGREE = 69;

export interface PrecipitationMapCell {
  precipitation: number;
  isCity: boolean;
}

@Injectable({ providedIn: 'root' })
export class PrecipitationMapService {
  pointsAroundCity(city: GeoLocation): GridPoint[][] {
    const latitudeStep = GRID_SPACING_MILES / MILES_PER_LATITUDE_DEGREE;
    const longitudeScale = Math.max(Math.abs(Math.cos((city.latitude * Math.PI) / 180)), 0.01);
    const longitudeStep = latitudeStep / longitudeScale;
    const center = Math.floor(GRID_SIZE / 2);

    return Array.from({ length: GRID_SIZE }, (_, row) =>
      Array.from({ length: GRID_SIZE }, (_, column) => ({
        latitude:
          row === center && column === center
            ? city.latitude
            : Math.max(-90, Math.min(90, city.latitude + (center - row) * latitudeStep)),
        longitude:
          row === center && column === center
            ? city.longitude
            : ((((city.longitude + (column - center) * longitudeStep + 180) % 360) + 360) % 360) -
              180,
      })),
    );
  }

  peakPrecipitationGrid(grid: PrecipitationGrid): PrecipitationMapCell[][] {
    return Array.from({ length: GRID_SIZE }, (_, row) =>
      Array.from({ length: GRID_SIZE }, (_, column) => ({
        precipitation: grid.cells.reduce(
          (peak, hour) => Math.max(peak, hour[row][column].precipitation),
          0,
        ),
        isCity: row === Math.floor(GRID_SIZE / 2) && column === Math.floor(GRID_SIZE / 2),
      })),
    );
  }
}
