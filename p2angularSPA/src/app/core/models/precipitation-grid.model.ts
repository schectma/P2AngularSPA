export interface GridPoint {
  latitude: number;
  longitude: number;
}

export interface GridCell extends GridPoint {
  /** Inches of precipitation in the hour. */
  precipitation: number;
  /** Degrees Fahrenheit. */
  temperature: number;
}

export interface PrecipitationGrid {
  /** Local ISO times, one per forecast hour. */
  times: string[];
  /** Indexed as cells[hour][row][column], matching the rows and columns of the requested points. */
  cells: GridCell[][][];
}
