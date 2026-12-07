import type { CurrentReport } from '../models/current.model';
import { MOCK_CURRENT_REPORTS } from '../mocks/current.mock';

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
