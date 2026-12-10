import { TestBed } from '@angular/core/testing';
import type { HourlyForecast } from '../../../core/models/forecast.model';
import { MOCK_FORECAST_CONDITIONS } from '../../../core/mocks/forecast.mock';
import { HourlyStrip } from './hourly-strip';

describe('HourlyStrip', () => {
  const [first, second] = MOCK_FORECAST_CONDITIONS[0].hourly;

  function render(hours: HourlyForecast[]): HTMLElement {
    const fixture = TestBed.createComponent(HourlyStrip);
    fixture.componentRef.setInput('hours', hours);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function items(el: HTMLElement): HTMLLIElement[] {
    return Array.from(el.querySelectorAll('li'));
  }

  it('renders one item per hour, labeling the first as Now', () => {
    const el = render([
      { ...first, time: '2026-12-06T09:00' },
      { ...second, time: '2026-12-06T15:00' },
    ]);

    expect(items(el).length).toBe(2);
    expect(items(el)[0].querySelector('.time')?.textContent?.trim()).toBe('Now');
    expect(items(el)[1].querySelector('.time')?.textContent?.trim()).toBe('3 PM');
  });

  it('shows the rounded temperature, icon and condition label', () => {
    const [item] = items(render([{ ...first, temperature: 64.6, weatherCode: 61 }]));

    expect(item.querySelector('.temp')?.textContent?.trim()).toBe('65°');
    expect(item.querySelector('app-weather-icon')).not.toBeNull();
    expect(item.textContent).toContain('Rain');
  });

  it('shows the precipitation chance only at 20% or more', () => {
    const [low, threshold, high] = items(
      render([
        { ...first, time: '2026-12-06T09:00', precipitationProbability: 19 },
        { ...first, time: '2026-12-06T10:00', precipitationProbability: 20 },
        { ...first, time: '2026-12-06T11:00', precipitationProbability: 40 },
      ]),
    );

    expect(low.querySelector('.precipitation')).toBeNull();
    expect(threshold.querySelector('.precipitation')?.textContent).toContain('20%');
    expect(high.querySelector('.precipitation')?.textContent).toContain(
      '40% chance of precipitation',
    );
  });

  it('makes the scrollable list keyboard focusable and named', () => {
    const list = render([first]).querySelector('ol');
    expect(list?.getAttribute('tabindex')).toBe('0');
    expect(list?.getAttribute('aria-label')).toBe('Hourly forecast');
  });
});
