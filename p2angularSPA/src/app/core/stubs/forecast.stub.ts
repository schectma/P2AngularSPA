import { HourlyForecast, DailyForecast, ForecastConditions, ForecastReport } from "../models/forecast.model";
import { MOCK_FORECAST_CONDITIONS, MOCK_FORECAST_REPORTS } from "../mocks/forecast.mock";

function cloneConditions(conditions: ForecastConditions): ForecastConditions {
  return {
    hourly: conditions.hourly.map((hour) => ({ ...hour })),
    daily: conditions.daily.map((day) => ({ ...day })),
  };
}

function cloneReport(report: ForecastReport): ForecastReport {
  return {
    location: {
      ...report.location,
      postcodes: [...report.location.postcodes],
    },
    forecast: cloneConditions(report.forecast),
  };
}

export function stubGetForecastReports(): ForecastReport[] {
  return MOCK_FORECAST_REPORTS.map(cloneReport);
}

export function stubGetForecastReportByLocationId(locationId: number): ForecastReport | undefined {
  const report = MOCK_FORECAST_REPORTS.find((mockReport) => mockReport.location.id === locationId);

  return report ? cloneReport(report) : undefined;
}
