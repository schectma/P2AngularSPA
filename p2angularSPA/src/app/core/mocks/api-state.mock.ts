import type { ApiState } from '../models/api-state.model';
import type { WeatherSummaryReport } from '../models/weather-summary.model';
import { stubGetWeatherSummaryReports } from '../stubs/weather-summary.stub';
import { createApiStateStub } from '../stubs/api-state.stub';

export const MOCK_API_STATES = {
  idle: createApiStateStub<WeatherSummaryReport[]>(),
  loading: createApiStateStub<WeatherSummaryReport[]>({ loading: true }),
  success: createApiStateStub({
    data: stubGetWeatherSummaryReports(),
  }),
  error: createApiStateStub<WeatherSummaryReport[]>({
    error: 'Unable to load weather data. Please try again.',
  }),
} satisfies Record<string, ApiState<WeatherSummaryReport[]>>;
