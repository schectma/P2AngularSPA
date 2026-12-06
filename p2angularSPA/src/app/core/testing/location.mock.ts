import type { GeoLocation } from '../models/location.model';

export const MOCK_LOCATIONS = [
  {
    id: 1,
    name: 'Seattle',
    latitude: 47.6062,
    longitude: -122.3321,
    country: 'United States',
    postcodes: ['98101', '98104'],
    admin1: 'Washington',
  },
  {
    id: 2,
    name: 'London',
    latitude: 51.5072,
    longitude: -0.1276,
    country: 'United Kingdom',
    postcodes: [],
    admin1: 'England',
  },
  {
    id: 3,
    name: 'Tokyo',
    latitude: 35.6762,
    longitude: 139.6503,
    country: 'Japan',
    postcodes: [],
  },
] satisfies GeoLocation[];

export function stubGetLocations(): GeoLocation[] {
  return MOCK_LOCATIONS.map((location) => ({
    ...location,
    postcodes: [...location.postcodes],
  }));
}

export function stubGetLocationById(id: number): GeoLocation | undefined {
  const location = MOCK_LOCATIONS.find((mockLocation) => mockLocation.id === id);

  return location ? { ...location, postcodes: [...location.postcodes] } : undefined;
}
