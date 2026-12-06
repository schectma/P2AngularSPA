import type { GeoLocation } from './location.model';

export interface HourlyForecast {
  time: string;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  weatherCode: number;
  precipitationProbability: number;
  precipitation: number;
  windSpeed: number;
  isDay: boolean;
}

export interface DailyForecast {
  date: string;
  weatherCode: number;
  maxTemperature: number;
  minTemperature: number;
  precipitationProbability: number;
  precipitationSum: number;
  sunrise: string;
  sunset: string;
  uvIndex: number;
}

export interface ForecastConditions {
  hourly: HourlyForecast[];
  daily: DailyForecast[];
}

export interface ForecastReport {
  location: GeoLocation;
  forecast: ForecastConditions;
}
