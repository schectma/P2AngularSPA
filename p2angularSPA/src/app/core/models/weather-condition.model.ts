export type WeatherIconName =
  | 'sun'
  | 'moon'
  | 'cloud-sun'
  | 'cloud-moon'
  | 'cloud'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'thunderstorm';

/** A readable description of an Open-Meteo WMO weather code. */
export interface WeatherCondition {
  label: string;
  icon: WeatherIconName;
}
