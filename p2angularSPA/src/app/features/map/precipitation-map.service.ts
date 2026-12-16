import { Injectable } from '@angular/core';
import type { GeoLocation } from '../../core/models/location.model';
import type { GridPoint, GridCell } from '../../core/models/precipitation-grid.model';
import { buildGrid, precipitationLevel } from '../../shared/utils/precipitation-grid';
import { TEMPERATURE_BANDS, type MapLayer } from './map-controls/map-legend';

export interface PrecipitationMapCell {
  value: number | null;
  color: string;
  isCity: boolean;
}

@Injectable({ providedIn: 'root' })
export class PrecipitationMapService {
  pointsAroundCity(city: GeoLocation): GridPoint[][] {
    return buildGrid(city);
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