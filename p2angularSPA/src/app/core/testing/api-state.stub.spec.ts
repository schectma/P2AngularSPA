import { describe, expect, it } from 'vitest';
import { MOCK_API_STATES } from '../mocks/api-state.mock';
import { createApiStateStub } from '../stubs/api-state.stub';

describe('API state test data', () => {
  it('provides idle, loading, success, and error mock states', () => {
    expect(MOCK_API_STATES.idle).toEqual({
      data: null,
      loading: false,
      error: null,
    });
    expect(MOCK_API_STATES.loading.loading).toBe(true);
    expect(MOCK_API_STATES.success.data?.length).toBeGreaterThan(0);
    expect(MOCK_API_STATES.error.error).toBeTruthy();
  });

  it('creates an API state stub with predictable defaults', () => {
    expect(createApiStateStub<string>()).toEqual({
      data: null,
      loading: false,
      error: null,
    });
  });

  it('applies partial overrides while preserving other defaults', () => {
    expect(createApiStateStub({ loading: true })).toEqual({
      data: null,
      loading: true,
      error: null,
    });
  });

  it('returns a fresh state object for each stub', () => {
    expect(createApiStateStub()).not.toBe(createApiStateStub());
  });
});
