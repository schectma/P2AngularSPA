import type { SearchCriteria } from '../models/search-criteria.model';
import { MOCK_SEARCH_CRITERIA } from '../mocks/search-criteria.mock';

export function stubGetSearchCriteria(): SearchCriteria[] {
  return MOCK_SEARCH_CRITERIA.map((criteria) => ({ ...criteria }));
}
