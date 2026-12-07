import { WeatherSummaryReport } from "../models/weather-summary.model";
import { MOCK_WEATHER_SUMMARY_REPORTS } from "../mocks/weather-summary.mock";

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