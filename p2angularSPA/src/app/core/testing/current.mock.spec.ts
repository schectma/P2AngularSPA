import {
  MOCK_CURRENT_CONDITIONS,
  MOCK_CURRENT_REPORTS,
} from '../mocks/current.mock';
import {
  stubGetCurrentReportByLocationId,
  stubGetCurrentReports,
} from '../stubs/current.stub';

describe('current mocks', () => {
  it('provides day and night conditions with typed reports', () => {
    expect(MOCK_CURRENT_CONDITIONS.some((conditions) => conditions.isDay)).toBe(true);
    expect(MOCK_CURRENT_CONDITIONS.some((conditions) => !conditions.isDay)).toBe(true);
    expect(MOCK_CURRENT_REPORTS).toHaveLength(2);
    expect(MOCK_CURRENT_REPORTS[0].location.name).toBe('Seattle');
  });

  it('returns current reports without sharing mutable data', () => {
    const reports = stubGetCurrentReports();

    expect(reports).toHaveLength(MOCK_CURRENT_REPORTS.length);
    expect(reports[0].current).toEqual(MOCK_CURRENT_REPORTS[0].current);
    expect(reports[0].current).not.toBe(MOCK_CURRENT_REPORTS[0].current);
    expect(reports[0].location.postcodes).not.toBe(MOCK_CURRENT_REPORTS[0].location.postcodes);
  });

  it('returns a report for a location id or undefined when it is unknown', () => {
    expect(stubGetCurrentReportByLocationId(2)?.location.name).toBe('London');
    expect(stubGetCurrentReportByLocationId(-1)).toBeUndefined();
  });
});
