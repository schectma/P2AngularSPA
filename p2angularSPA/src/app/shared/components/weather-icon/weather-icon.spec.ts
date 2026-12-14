import { TestBed } from '@angular/core/testing';
import type { WeatherIconName } from '../../../core/models/weather-condition.model';
import { WeatherIcon } from './weather-icon';

describe('WeatherIcon', () => {
  function render(name: WeatherIconName): HTMLElement {
    const fixture = TestBed.createComponent(WeatherIcon);
    fixture.componentRef.setInput('name', name);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('draws the named icon hidden from screen readers', () => {
    const svg = render('rain').querySelector('svg');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.querySelectorAll('path').length).toBe(2);
  });

  it('draws a different shape for each name', () => {
    const sun = render('sun').innerHTML;
    expect(sun).not.toBe(render('moon').innerHTML);
  });
});
