import type { CurrentConditions, CurrentReport } from '../models/current.model';
import { MOCK_LOCATIONS } from './location.mock';

export const MOCK_CURRENT_CONDITIONS = [
  {
    temperature: 18.4,
    apparentTemperature: 17.9,
    humidity: 72,
    weatherCode: 3,
    precipitation: 0,
    isDay: true,
  },
  {
    temperature: 6.2,
    apparentTemperature: 3.8,
    humidity: 81,
    weatherCode: 61,
    precipitation: 1.4,
    isDay: false,
  },
] satisfies CurrentConditions[];

export const MOCK_CURRENT_REPORTS = [
  {
    location: MOCK_LOCATIONS[0],
    current: MOCK_CURRENT_CONDITIONS[0],
  },
  {
    location: MOCK_LOCATIONS[1],
    current: MOCK_CURRENT_CONDITIONS[1],
  },
] satisfies CurrentReport[];

function cloneReport(report: CurrentReport): CurrentReport {
  return {
    location: {
      ...report.location,
      postcodes: [...report.location.postcodes],
    },
    current: { ...report.current },
  };
}

export function stubGetCurrentReports(): CurrentReport[] {
  return MOCK_CURRENT_REPORTS.map(cloneReport);
}

export function stubGetCurrentReportByLocationId(locationId: number): CurrentReport | undefined {
  const report = MOCK_CURRENT_REPORTS.find((mockReport) => mockReport.location.id === locationId);

  return report ? cloneReport(report) : undefined;
}
