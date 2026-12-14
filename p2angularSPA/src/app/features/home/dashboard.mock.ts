import type { CurrentConditions } from '../../core/models/current.model';
import type { GeoLocation } from '../../core/models/location.model';

export const MOCK_DASHBOARD_CITY: GeoLocation = {
  id: 1,
  name: 'Boston',
  country: 'United States',
  latitude: 42.36,
  longitude: -71.06,
  postcodes: [],
};

export const MOCK_DENVER: GeoLocation = {
  ...MOCK_DASHBOARD_CITY,
  id: 2,
  name: 'Denver',
  latitude: 39.74,
  longitude: -104.99,
};

export const MOCK_FREEZING_CONDITIONS: CurrentConditions = {
  temperature: 0,
  weatherCode: 0,
  isDay: true,
  apparentTemperature: -2,
  humidity: 60,
  precipitation: 0,
  windSpeed: 4,
};
