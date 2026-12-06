import type { WeatherSummaryReport } from '../models/weather-summary.model';
import { MOCK_FORECAST_CONDITIONS } from './forecast.mock';
import { MOCK_LOCATIONS } from './location.mock';

export const MOCK_WEATHER_SUMMARY_REPORTS = [
  {
    location: MOCK_LOCATIONS[0],
    current: {
      temperature: 8.4,
      apparentTemperature: 7.8,
      humidity: 72,
      weatherCode: 3,
      precipitation: 0,
      isDay: true,
    },
    forecast: MOCK_FORECAST_CONDITIONS[0],
    lastUpdated: '2026-12-06T09:00:00-08:00',
  },
  {
    location: MOCK_LOCATIONS[1],
    current: {
      temperature: 6.2,
      apparentTemperature: 3.8,
      humidity: 81,
      weatherCode: 61,
      precipitation: 1.4,
      isDay: false,
    },
    forecast: MOCK_FORECAST_CONDITIONS[1],
    lastUpdated: '2026-12-06T22:00:00Z',
  },
] satisfies WeatherSummaryReport[];

function cloneReport(report: WeatherSummaryReport): WeatherSummaryReport {
  return {
    location: {
      ...report.location,
      postcodes: [...report.location.postcodes],
    },
    current: { ...report.current },
    forecast: {
      hourly: report.forecast.hourly.map((hour) => ({ ...hour })),
      daily: report.forecast.daily.map((day) => ({ ...day })),
    },
    lastUpdated: report.lastUpdated,
  };
}

export function stubGetWeatherSummaryReports(): WeatherSummaryReport[] {
  return MOCK_WEATHER_SUMMARY_REPORTS.map(cloneReport);
}

export function stubGetWeatherSummaryReportByLocationId(
  locationId: number,
): WeatherSummaryReport | undefined {
  const report = MOCK_WEATHER_SUMMARY_REPORTS.find(
    (mockReport) => mockReport.location.id === locationId,
  );

  return report ? cloneReport(report) : undefined;
}
