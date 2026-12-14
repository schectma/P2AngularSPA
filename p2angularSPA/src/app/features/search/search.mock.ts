import type { GeoLocation } from '../../core/models/location.model';
import { MOCK_LOCATIONS } from '../../core/mocks/location.mock';

export const MOCK_SEARCH_LOCATIONS = {
  seattle: MOCK_LOCATIONS[0],
  london: MOCK_LOCATIONS[1],
  tokyo: MOCK_LOCATIONS[2],
} satisfies Record<'seattle' | 'london' | 'tokyo', GeoLocation>;

export const MOCK_MIXED_SEARCH_RESULTS: GeoLocation[] = [
  {
    ...MOCK_SEARCH_LOCATIONS.london,
    id: 10,
    name: 'Springvale',
    admin1: undefined,
    country: 'Australia',
    latitude: -38,
    longitude: 145,
  },
  {
    ...MOCK_SEARCH_LOCATIONS.seattle,
    id: 13,
    name: 'Springfield',
    admin1: 'Massachusetts',
    latitude: 42,
    longitude: -73,
    population: 155000,
  },
  {
    ...MOCK_SEARCH_LOCATIONS.tokyo,
    id: 12,
    name: 'Springfield Lakes',
    country: 'Australia',
    latitude: -28,
    longitude: 153,
    population: 20000,
  },
  {
    ...MOCK_SEARCH_LOCATIONS.seattle,
    id: 11,
    name: 'Springfield',
    admin1: 'Illinois',
    latitude: 40,
    longitude: -90,
    population: 114000,
  },
];
