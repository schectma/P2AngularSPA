import { MOCK_LOCATIONS } from '../mocks/location.mock';
import { stubGetLocationById, stubGetLocations } from '../stubs/location.stub';

describe('location mocks', () => {
  it('provides locations with and without the optional admin1 field', () => {
    expect(MOCK_LOCATIONS.some((location) => 'admin1' in location)).toBe(true);
    expect(MOCK_LOCATIONS.some((location) => !('admin1' in location))).toBe(true);
    expect(MOCK_LOCATIONS.every((location) => Array.isArray(location.postcodes))).toBe(true);
  });

  it('returns all mock locations without sharing mutable postcode arrays', () => {
    const locations = stubGetLocations();

    expect(locations).toHaveLength(MOCK_LOCATIONS.length);
    expect(locations[0].postcodes).toEqual(MOCK_LOCATIONS[0].postcodes);
    expect(locations[0].postcodes).not.toBe(MOCK_LOCATIONS[0].postcodes);
  });

  it('returns a matching location or undefined for an unknown id', () => {
    expect(stubGetLocationById(3)?.name).toBe('Tokyo');
    expect(stubGetLocationById(-1)).toBeUndefined();
  });
});
