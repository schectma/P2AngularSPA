import type {
  DailyForecast,
  ForecastConditions,
  ForecastReport,
  HourlyForecast,
} from '../models/forecast.model';
import { MOCK_LOCATIONS } from './location.mock';

export const MOCK_FORECAST_CONDITIONS = [
  {
    hourly: [
      {
        time: '2026-12-06T09:00',
        temperature: 8.4,
        apparentTemperature: 7.8,
        humidity: 72,
        weatherCode: 3,
        precipitationProbability: 10,
        precipitation: 0,
        windSpeed: 6.2,
        isDay: true,
      },
      {
        time: '2026-12-06T10:00',
        temperature: 9.1,
        apparentTemperature: 8.6,
        humidity: 68,
        weatherCode: 2,
        precipitationProbability: 5,
        precipitation: 0,
        windSpeed: 7.1,
        isDay: true,
      },
    ] satisfies HourlyForecast[],
    daily: [
      {
        date: '2026-12-06',
        weatherCode: 3,
        maxTemperature: 11.2,
        minTemperature: 5.4,
        precipitationProbability: 10,
        precipitationSum: 0,
        sunrise: '2026-12-06T07:42',
        sunset: '2026-12-06T16:18',
        uvIndex: 1.2,
      },
      {
        date: '2026-12-07',
        weatherCode: 61,
        maxTemperature: 9.6,
        minTemperature: 4.8,
        precipitationProbability: 75,
        precipitationSum: 3.2,
        sunrise: '2026-12-07T07:43',
        sunset: '2026-12-07T16:18',
        uvIndex: 1.1,
      },
      {
        date: '2026-12-08',
        weatherCode: 2,
        maxTemperature: 10.1,
        minTemperature: 3.9,
        precipitationProbability: 15,
        precipitationSum: 0,
        sunrise: '2026-12-08T07:44',
        sunset: '2026-12-08T16:17',
        uvIndex: 1.3,
      },
      {
        date: '2026-12-09',
        weatherCode: 3,
        maxTemperature: 8.8,
        minTemperature: 4.1,
        precipitationProbability: 20,
        precipitationSum: 0.2,
        sunrise: '2026-12-09T07:45',
        sunset: '2026-12-09T16:17',
        uvIndex: 1.0,
      },
      {
        date: '2026-12-10',
        weatherCode: 61,
        maxTemperature: 7.9,
        minTemperature: 3.7,
        precipitationProbability: 80,
        precipitationSum: 4.1,
        sunrise: '2026-12-10T07:46',
        sunset: '2026-12-10T16:16',
        uvIndex: 0.9,
      },
      {
        date: '2026-12-11',
        weatherCode: 61,
        maxTemperature: 8.2,
        minTemperature: 2.8,
        precipitationProbability: 60,
        precipitationSum: 1.8,
        sunrise: '2026-12-11T07:47',
        sunset: '2026-12-11T16:16',
        uvIndex: 0.9,
      },
      {
        date: '2026-12-12',
        weatherCode: 1,
        maxTemperature: 9.4,
        minTemperature: 3.2,
        precipitationProbability: 5,
        precipitationSum: 0,
        sunrise: '2026-12-12T07:48',
        sunset: '2026-12-12T16:15',
        uvIndex: 1.1,
      },
    ] satisfies DailyForecast[],
  },
  {
    hourly: [
      {
        time: '2026-12-06T09:00',
        temperature: 7.2,
        apparentTemperature: 5.6,
        humidity: 81,
        weatherCode: 61,
        precipitationProbability: 65,
        precipitation: 0.8,
        windSpeed: 12.4,
        isDay: true,
      },
      {
        time: '2026-12-06T10:00',
        temperature: 7.8,
        apparentTemperature: 6.3,
        humidity: 78,
        weatherCode: 3,
        precipitationProbability: 35,
        precipitation: 0.2,
        windSpeed: 11.1,
        isDay: true,
      },
    ] satisfies HourlyForecast[],
    daily: [
      {
        date: '2026-12-06',
        weatherCode: 61,
        maxTemperature: 9.2,
        minTemperature: 4.1,
        precipitationProbability: 70,
        precipitationSum: 2.4,
        sunrise: '2026-12-06T07:52',
        sunset: '2026-12-06T15:52',
        uvIndex: 1.0,
      },
      {
        date: '2026-12-07',
        weatherCode: 3,
        maxTemperature: 8.5,
        minTemperature: 3.8,
        precipitationProbability: 20,
        precipitationSum: 0,
        sunrise: '2026-12-07T07:53',
        sunset: '2026-12-07T15:51',
        uvIndex: 1.1,
      },
      {
        date: '2026-12-08',
        weatherCode: 2,
        maxTemperature: 9.1,
        minTemperature: 4.3,
        precipitationProbability: 15,
        precipitationSum: 0,
        sunrise: '2026-12-08T07:54',
        sunset: '2026-12-08T15:51',
        uvIndex: 1.2,
      },
      {
        date: '2026-12-09',
        weatherCode: 61,
        maxTemperature: 7.4,
        minTemperature: 3.6,
        precipitationProbability: 75,
        precipitationSum: 3.7,
        sunrise: '2026-12-09T07:55',
        sunset: '2026-12-09T15:50',
        uvIndex: 0.9,
      },
      {
        date: '2026-12-10',
        weatherCode: 3,
        maxTemperature: 8.1,
        minTemperature: 2.9,
        precipitationProbability: 10,
        precipitationSum: 0,
        sunrise: '2026-12-10T07:56',
        sunset: '2026-12-10T15:50',
        uvIndex: 1.0,
      },
      {
        date: '2026-12-11',
        weatherCode: 61,
        maxTemperature: 7.8,
        minTemperature: 3.3,
        precipitationProbability: 60,
        precipitationSum: 1.9,
        sunrise: '2026-12-11T07:57',
        sunset: '2026-12-11T15:49',
        uvIndex: 0.9,
      },
      {
        date: '2026-12-12',
        weatherCode: 1,
        maxTemperature: 8.9,
        minTemperature: 3.1,
        precipitationProbability: 5,
        precipitationSum: 0,
        sunrise: '2026-12-12T07:58',
        sunset: '2026-12-12T15:49',
        uvIndex: 1.1,
      },
    ] satisfies DailyForecast[],
  },
] satisfies ForecastConditions[];

export const MOCK_FORECAST_REPORTS = [
  {
    location: MOCK_LOCATIONS[0],
    forecast: MOCK_FORECAST_CONDITIONS[0],
  },
  {
    location: MOCK_LOCATIONS[1],
    forecast: MOCK_FORECAST_CONDITIONS[1],
  },
] satisfies ForecastReport[];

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
