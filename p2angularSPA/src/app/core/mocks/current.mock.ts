import type { CurrentConditions, CurrentReport } from '../models/current.model';
import { MOCK_LOCATIONS } from './location.mock';

export const MOCK_CURRENT_CONDITIONS = [
  {
    temperature: 18.4,
    apparentTemperature: 17.9,
    humidity: 72,
    weatherCode: 3,
    precipitation: 0,
    windSpeed: 6.2,
    isDay: true,
  },
  {
    temperature: 6.2,
    apparentTemperature: 3.8,
    humidity: 81,
    weatherCode: 61,
    precipitation: 1.4,
    windSpeed: 12.4,
    isDay: false,
  },
] satisfies CurrentConditions[];

export const MOCK_CURRENT_REPORTS = [
  {
    location: MOCK_LOCATIONS[0],
    current: MOCK_CURRENT_CONDITIONS[0],
  },
  {
    location: MOCK_LOCATIONS[1],
    current: MOCK_CURRENT_CONDITIONS[1],
  },
] satisfies CurrentReport[];
