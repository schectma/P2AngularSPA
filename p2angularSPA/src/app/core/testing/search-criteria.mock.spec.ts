import { MOCK_SEARCH_CRITERIA } from '../mocks/search-criteria.mock';
import { stubGetSearchCriteria } from '../stubs/search-criteria.stub';

describe('search criteria mocks', () => {
  it('provides location queries with optional geocoding filters', () => {
    expect(MOCK_SEARCH_CRITERIA.map((criteria) => criteria.query)).toEqual([
      'Seattle',
      'London',
      'Tokyo',
    ]);
    expect(MOCK_SEARCH_CRITERIA.some((criteria) => criteria.countryCode !== undefined)).toBe(true);
  });

  it('returns criteria copies without sharing mutable objects', () => {
    const criteria = stubGetSearchCriteria();

    expect(criteria).toEqual(MOCK_SEARCH_CRITERIA);
    expect(criteria[0]).not.toBe(MOCK_SEARCH_CRITERIA[0]);

    criteria[0].query = 'Changed';

    expect(MOCK_SEARCH_CRITERIA[0].query).toBe('Seattle');
  });
});
