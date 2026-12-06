import type { SearchCriteria } from '../models/search-criteria.model';

export const MOCK_SEARCH_CRITERIA = [
  {
    query: 'Seattle',
    countryCode: 'US',
  },
  {
    query: 'London',
    countryCode: 'GB',
  },
  {
    query: 'Tokyo',
    countryCode: 'JP',
  },
] satisfies SearchCriteria[];
