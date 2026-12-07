import { TestBed } from '@angular/core/testing';
import type { ApiState } from '../../../core/models/api-state.model';
import { MOCK_API_STATES } from '../../../core/mocks/api-state.mock';
import { createApiStateStub } from '../../../core/stubs/api-state.stub';
import { ApiStatus } from './api-status';

describe('ApiStatus', () => {
  function render(state: ApiState<unknown>, emptyMessage?: string): HTMLElement {
    const fixture = TestBed.createComponent(ApiStatus);
    fixture.componentRef.setInput('state', state);
    if (emptyMessage) fixture.componentRef.setInput('emptyMessage', emptyMessage);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows nothing when idle or when data loaded', () => {
    for (const state of [MOCK_API_STATES.idle, MOCK_API_STATES.success]) {
      const el = render(state);
      expect(el.querySelector('[role="status"]')?.textContent?.trim()).toBe('');
      expect(el.querySelector('[role="alert"]')).toBeNull();
    }
  });

  it('shows the loading message inside the status region', () => {
    const el = render(MOCK_API_STATES.loading);
    expect(el.querySelector('[role="status"]')?.textContent?.trim()).toBe('Loading...');
  });

  it('shows the error as an alert', () => {
    const el = render(MOCK_API_STATES.error);
    expect(el.querySelector('[role="alert"]')?.textContent?.trim()).toBe(
      MOCK_API_STATES.error.error,
    );
  });

  it('hides a stale error while a new request is loading', () => {
    const el = render(createApiStateStub({ loading: true, error: 'Old failure' }));
    expect(el.querySelector('[role="alert"]')).toBeNull();
  });

  it('shows the empty message for an empty list', () => {
    const el = render(createApiStateStub({ data: [] }), 'No cities found.');
    expect(el.querySelector('[role="status"]')?.textContent?.trim()).toBe('No cities found.');
  });
});
