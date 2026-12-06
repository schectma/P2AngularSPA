import type { ApiState } from '../models/api-state.model';

export function createApiStateStub<T = unknown>(
  overrides: Partial<ApiState<T>> = {},
): ApiState<T> {
  return {
    data: null,
    loading: false,
    error: null,
    ...overrides,
  };
}
