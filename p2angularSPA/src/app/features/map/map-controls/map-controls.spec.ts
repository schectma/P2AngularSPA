import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { MapControls } from './map-controls';
import { MOCK_MAP_GRID } from './map-controls.mock';

describe('MapControls', () => {
  function render() {
    const fixture = TestBed.createComponent(MapControls);
    fixture.componentRef.setInput('grid', MOCK_MAP_GRID);
    fixture.componentRef.setInput('cityName', 'Boston');
    fixture.detectChanges();
    const panel: HTMLElement = fixture.nativeElement;
    const slider = panel.querySelector('input')!;
    const play = panel.querySelector<HTMLButtonElement>('.play')!;
    return { fixture, panel, slider, play, controls: fixture.componentInstance };
  }

  afterEach(() => vi.useRealTimers());

  it('shows the 12 local hours, dry summary and precipitation legend', () => {
    const { panel, slider } = render();
    expect(slider.max).toBe('11');
    expect(slider.getAttribute('aria-valuetext')).toBe('12 PM · Now');
    expect(panel.textContent).toContain('No precipitation expected');
    expect(panel.querySelectorAll('li')).toHaveLength(5);
    expect(panel.textContent).toContain('in/h');
  });

  it('emits slider changes, pauses playback and finds the heaviest cell', () => {
    const { fixture, controls, slider, panel, play } = render();
    const update = vi.fn();
    controls.hour.subscribe(update);
    play.click();
    slider.value = '3';
    slider.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(update).toHaveBeenCalledWith(3);
    expect(slider.getAttribute('aria-valuetext')).toBe('3 PM · in 3 hours');
    expect(panel.textContent).toContain('0.35 in/h, ~40 mi SW of Boston');
    expect(play.getAttribute('aria-label')).toContain('Play');
  });

  it('changes the legend and summary without changing the selected time', () => {
    const { fixture, controls, panel } = render();
    controls.hour.set(3);
    const change = vi.fn();
    controls.layer.subscribe(change);
    panel.querySelectorAll('button')[1].click();
    fixture.detectChanges();
    expect(change).toHaveBeenCalledWith('temperature');
    expect(panel.textContent).toContain('Temperature (°F)');
    expect(panel.textContent).toContain('33 to 43 °F');
    expect(controls.hour()).toBe(3);
  });

  it('pauses, resumes and loops from the last hour to Now', () => {
    vi.useFakeTimers();
    const { fixture, controls, play } = render();
    play.click();
    fixture.detectChanges();
    vi.advanceTimersByTime(1500);
    expect(controls.hour()).toBe(1);
    play.click();
    fixture.detectChanges();
    vi.advanceTimersByTime(3000);
    expect(controls.hour()).toBe(1);
    play.click();
    fixture.detectChanges();
    vi.advanceTimersByTime(15000);
    fixture.detectChanges();
    expect(controls.hour()).toBe(11);
    expect(play.getAttribute('aria-label')).toBe('Pause');
    vi.advanceTimersByTime(1500);
    expect(controls.hour()).toBe(0);
    fixture.destroy();
  });

  it('handles midnight, shorter forecasts and empty grids', () => {
    const { fixture, controls, panel, play } = render();
    controls.hour.set(10);
    fixture.componentRef.setInput('grid', { times: ['2026-12-15T00:00'], cells: [[]] });
    fixture.detectChanges();
    expect(controls.hour()).toBe(0);
    expect(play.disabled).toBe(true);
    expect(panel.textContent).toContain('12 AM');
    expect(panel.textContent).toContain('No readings');
    fixture.componentRef.setInput('grid', { times: [], cells: [] });
    fixture.detectChanges();
    expect(panel.textContent).toContain('No forecast hours');
  });
});
