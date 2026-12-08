import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { ApiState } from '../../../core/models/api-state.model';

/**
 * Shows the loading, error, or empty state of an ApiState. Place it above the
 * page's own content and render the data yourself with `@if (state().data; as data)`.
 */
@Component({
  selector: 'app-api-status',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- The status region stays in the DOM so screen readers announce changes inside it. -->
    <div role="status">
      @if (state().loading) {
        <p class="message"><span class="spinner" aria-hidden="true"></span>Loading...</p>
      } @else if (isEmpty()) {
        <p class="message">{{ emptyMessage() }}</p>
      }
    </div>
    @if (!state().loading && state().error; as error) {
      <p class="message error" role="alert">{{ error }}</p>
    }
  `,
  styles: `
    .message {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin: 0 0 1rem;
      padding: 1rem;
      border: 1px solid #d8e4ed;
      border-radius: 0.625rem;
      background: #fff;
    }

    .error {
      border-color: #e3a3a6;
      background: #fdeced;
      color: #8a1c22;
    }

    .spinner {
      width: 1.25rem;
      height: 1.25rem;
      border: 3px solid #d8e4ed;
      border-top-color: #17578d;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @media (prefers-reduced-motion: reduce) {
      .spinner {
        animation-duration: 3s;
      }
    }

    @keyframes spin {
      to {
        transform: rotate(1turn);
      }
    }
  `,
})
export class ApiStatus {
  readonly state = input.required<ApiState<unknown>>();
  readonly emptyMessage = input('No results found.');

  protected readonly isEmpty = computed(() => {
    const { loading, error, data } = this.state();
    return !loading && !error && Array.isArray(data) && data.length === 0;
  });
}
