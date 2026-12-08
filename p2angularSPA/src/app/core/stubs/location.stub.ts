import type { GeoLocation } from '../models/location.model';
import { MOCK_LOCATIONS } from '../mocks/location.mock';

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
