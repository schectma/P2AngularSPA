import { Injectable } from '@angular/core';
import type { GeoLocation } from '../../core/models/location.model';
import type { GridPoint, GridCell } from '../../core/models/precipitation-grid.model';
import { precipitationLevel } from '../../shared/utils/precipitation-grid';
import { TEMPERATURE_BANDS, type MapLayer } from './map-controls/map-legend';

const GRID_SIZE = 11;
const GRID_SPACING_MILES = 14;
const MILES_PER_LATITUDE_DEGREE = 69;

export interface PrecipitationMapCell {
  value: number | null;
  color: string;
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

  hourlyCells(rows: GridCell[][], layer: MapLayer): PrecipitationMapCell[][] {
    const middle = Math.floor(rows.length / 2);
    return rows.map((row, y) =>
      row.map((cell, x) => {
        const isCity = y === middle && x === Math.floor(row.length / 2);
        const value = cell[layer];
        if (!Number.isFinite(value)) return { isCity, value: null, color: 'transparent' };
        const color =
          layer === 'precipitation'
            ? precipitationLevel(value).color
            : TEMPERATURE_BANDS.reduce((match, band) => (value >= band.min ? band : match)).color;
        return { isCity, value, color };
      }),
    );
  }
}
