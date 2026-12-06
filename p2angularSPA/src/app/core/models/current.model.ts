import { GeoLocation } from "./location.model";

export interface CurrentConditions {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  weatherCode: number;
  precipitation: number;
  isDay: boolean;
}

export interface CurrentReport {
    location: Location;
    current: CurrentConditions;
}