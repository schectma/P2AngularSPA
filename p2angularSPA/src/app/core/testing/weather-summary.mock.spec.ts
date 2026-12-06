import {
  MOCK_WEATHER_SUMMARY_REPORTS
} from '../mocks/weather-summary.mock';

import {
  stubGetWeatherSummaryReportByLocationId,
  stubGetWeatherSummaryReports
} from '../stubs/weather-summary.stub';

describe('weather summary mocks', () => {
  it('provides current conditions and hourly and daily forecasts for the page', () => {
    expect(MOCK_WEATHER_SUMMARY_REPORTS.some((report) => report.current.isDay)).toBe(true);
    expect(MOCK_WEATHER_SUMMARY_REPORTS.some((report) => !report.current.isDay)).toBe(true);
    expect(MOCK_WEATHER_SUMMARY_REPORTS).toHaveLength(2);
    expect(MOCK_WEATHER_SUMMARY_REPORTS[0].forecast.hourly.length).toBeGreaterThan(0);
    expect(MOCK_WEATHER_SUMMARY_REPORTS[0].forecast.daily).toHaveLength(7);
    expect(MOCK_WEATHER_SUMMARY_REPORTS[0].lastUpdated).toBeTruthy();
    expect(MOCK_WEATHER_SUMMARY_REPORTS[0].location.name).toBe('Seattle');
  });

  it('returns summary reports without sharing mutable data', () => {
    const reports = stubGetWeatherSummaryReports();

    expect(reports).toHaveLength(MOCK_WEATHER_SUMMARY_REPORTS.length);
    expect(reports[0].current).toEqual(MOCK_WEATHER_SUMMARY_REPORTS[0].current);
    expect(reports[0].current).not.toBe(MOCK_WEATHER_SUMMARY_REPORTS[0].current);
    expect(reports[0].forecast.hourly).not.toBe(MOCK_WEATHER_SUMMARY_REPORTS[0].forecast.hourly);
    expect(reports[0].forecast.hourly[0]).not.toBe(
      MOCK_WEATHER_SUMMARY_REPORTS[0].forecast.hourly[0],
    );
    expect(reports[0].forecast.daily).not.toBe(MOCK_WEATHER_SUMMARY_REPORTS[0].forecast.daily);
    expect(reports[0].forecast.daily[0]).not.toBe(
      MOCK_WEATHER_SUMMARY_REPORTS[0].forecast.daily[0],
    );
    expect(reports[0].location.postcodes).not.toBe(
      MOCK_WEATHER_SUMMARY_REPORTS[0].location.postcodes,
    );
  });

  it('returns a report for a location id or undefined when it is unknown', () => {
    expect(stubGetWeatherSummaryReportByLocationId(2)?.location.name).toBe('London');
    expect(stubGetWeatherSummaryReportByLocationId(-1)).toBeUndefined();
  });
});
