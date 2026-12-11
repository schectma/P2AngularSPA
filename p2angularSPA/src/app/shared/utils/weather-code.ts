import type { WeatherCondition } from '../../core/models/weather-condition.model';

/**
 * Turns an Open-Meteo WMO weather code into a label and icon, so every forecast
 * section describes the weather the same way. `isDay` picks the night icon.
 */
export function describeWeather(code: number, isDay: boolean): WeatherCondition {
  if (code === 0) return { label: 'Clear', icon: isDay ? 'sun' : 'moon' };
  if (code <= 2) return { label: 'Partly cloudy', icon: isDay ? 'cloud-sun' : 'cloud-moon' };
  if (code === 3) return { label: 'Overcast', icon: 'cloud' };
  if (code < 50) return { label: 'Fog', icon: 'fog' };
  if (code >= 95) return { label: 'Thunderstorms', icon: 'thunderstorm' };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { label: 'Snow', icon: 'snow' };
  }
  if (code <= 57) return { label: 'Drizzle', icon: 'drizzle' };
  return { label: 'Rain', icon: 'rain' };
}
