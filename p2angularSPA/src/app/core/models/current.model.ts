import type { GeoLocation } from './location.model';

export interface CurrentConditions {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  weatherCode: number;
  precipitation: number;
  windSpeed: number;
  isDay: boolean;
}

export interface CurrentReport {
  location: GeoLocation;
  current: CurrentConditions;
}
