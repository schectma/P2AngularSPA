import { describeWeather } from './weather-code';

describe('describeWeather', () => {
  it.each([
    [0, 'Clear', 'sun'],
    [2, 'Partly cloudy', 'cloud-sun'],
    [3, 'Overcast', 'cloud'],
    [45, 'Fog', 'fog'],
    [53, 'Drizzle', 'drizzle'],
    [61, 'Rain', 'rain'],
    [81, 'Rain', 'rain'],
    [73, 'Snow', 'snow'],
    [86, 'Snow', 'snow'],
    [95, 'Thunderstorms', 'thunderstorm'],
  ])('describes code %i as %s', (code, label, icon) => {
    expect(describeWeather(code, true)).toEqual({ label, icon });
  });

  it('uses the night icon when it is not daytime, keeping the label', () => {
    expect(describeWeather(0, false)).toEqual({ label: 'Clear', icon: 'moon' });
    expect(describeWeather(2, false)).toEqual({ label: 'Partly cloudy', icon: 'cloud-moon' });
  });
});
