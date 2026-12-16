export interface GridPoint {
  latitude: number;
  longitude: number;
}

export interface GridCell extends GridPoint {
  precipitation: number;
  temperature: number;
}

export interface PrecipitationLevel {
  label: 'None' | 'Light' | 'Moderate' | 'Heavy' | 'Very heavy';
  min: number;
  color: string;
}

export interface PrecipitationGrid {
  times: string[];
  cells: GridCell[][][];
}
