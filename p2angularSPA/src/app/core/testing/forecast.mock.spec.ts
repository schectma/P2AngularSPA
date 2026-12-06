import {
  MOCK_FORECAST_CONDITIONS,
  MOCK_FORECAST_REPORTS
} from '../mocks/forecast.mock';

import { 
  stubGetForecastReportByLocationId,
  stubGetForecastReports
} from '../stubs/forecast.stub';

describe('forecast mocks', () => {
  it('provides hourly conditions and a seven-day forecast for each report', () => {
    expect(MOCK_FORECAST_CONDITIONS).toHaveLength(2);
    expect(MOCK_FORECAST_CONDITIONS.every((conditions) => conditions.hourly.length > 0)).toBe(true);
    expect(MOCK_FORECAST_CONDITIONS.every((conditions) => conditions.daily.length === 7)).toBe(
      true,
    );
    expect(MOCK_FORECAST_REPORTS[0].location.name).toBe('Seattle');
  });

  it('returns forecast reports without sharing mutable data', () => {
    const reports = stubGetForecastReports();

    expect(reports).toHaveLength(MOCK_FORECAST_REPORTS.length);
    expect(reports[0].forecast).toEqual(MOCK_FORECAST_REPORTS[0].forecast);
    expect(reports[0].forecast).not.toBe(MOCK_FORECAST_REPORTS[0].forecast);
    expect(reports[0].forecast.hourly[0]).not.toBe(MOCK_FORECAST_REPORTS[0].forecast.hourly[0]);
    expect(reports[0].forecast.daily[0]).not.toBe(MOCK_FORECAST_REPORTS[0].forecast.daily[0]);
    expect(reports[0].location.postcodes).not.toBe(MOCK_FORECAST_REPORTS[0].location.postcodes);
  });

  it('returns a report for a location id or undefined when it is unknown', () => {
    expect(stubGetForecastReportByLocationId(2)?.location.name).toBe('London');
    expect(stubGetForecastReportByLocationId(-1)).toBeUndefined();
  });
});
