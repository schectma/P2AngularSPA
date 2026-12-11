import { HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import type { Observable } from 'rxjs';
import type { CurrentConditions } from '../models/current.model';
import type { ForecastConditions } from '../models/forecast.model';
import type { GeoLocation } from '../models/location.model';
import { ApiHttpService } from './api-http.service';
import { OpenMeteoLocationSearchService } from './open-meteo-location-search.service';
import { OpenMeteoService } from './open-meteo.service';

interface OpenMeteoCurrentResponse {
  current?: {
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    weather_code: number;
    precipitation: number;
    wind_speed_10m: number;
    is_day: number;
  } | null;
}

interface OpenMeteoForecastResponse {
  hourly?: {
    time: string[];
    temperature_2m: number[];
    apparent_temperature: number[];
    relative_humidity_2m: number[];
    weather_code: number[];
    precipitation_probability: number[];
    precipitation: number[];
    wind_speed_10m: number[];
    is_day: number[];
  } | null;
  daily?: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
    precipitation_sum: number[];
    sunrise: string[];
    sunset: string[];
    uv_index_max: number[];
  } | null;
}

@Injectable({ providedIn: 'root' })
export class OpenMeteoHttpService extends OpenMeteoService {
  private readonly api = inject(ApiHttpService);
  private readonly locationSearch = inject(OpenMeteoLocationSearchService);

  override searchLocations(query: string): Observable<GeoLocation[]> {
    return this.locationSearch.searchLocations(query);
  }

  override getCurrentConditions(
    latitude: number,
    longitude: number,
  ): Observable<CurrentConditions | undefined> {
    const params = new HttpParams()
      .set('latitude', latitude)
      .set('longitude', longitude)
      .set(
        'current',
        'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m',
      )
      .set('temperature_unit', 'fahrenheit')
      .set('wind_speed_unit', 'mph')
      .set('precipitation_unit', 'inch');

    return this.api
      .get<OpenMeteoCurrentResponse>('https://api.open-meteo.com/v1/forecast', params)
      .pipe(
        map(({ current }) =>
          current
            ? {
                temperature: current.temperature_2m,
                apparentTemperature: current.apparent_temperature,
                humidity: current.relative_humidity_2m,
                weatherCode: current.weather_code,
                precipitation: current.precipitation,
                windSpeed: current.wind_speed_10m,
                isDay: current.is_day === 1,
              }
            : undefined,
        ),
      );
  }

  override getForecast(
    latitude: number,
    longitude: number,
  ): Observable<ForecastConditions | undefined> {
    const params = new HttpParams()
      .set('latitude', latitude)
      .set('longitude', longitude)
      .set(
        'hourly',
        'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,precipitation_probability,precipitation,wind_speed_10m,is_day',
      )
      .set(
        'daily',
        'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,sunrise,sunset,uv_index_max',
      )
      .set('forecast_days', 7)
      // Hourly data then starts at the current hour in the location's own timezone.
      .set('forecast_hours', 24)
      .set('temperature_unit', 'fahrenheit')
      .set('wind_speed_unit', 'mph')
      .set('precipitation_unit', 'inch')
      .set('forecast_days', 8)
      .set('timezone', 'auto');

    return this.api
      .get<OpenMeteoForecastResponse>('https://api.open-meteo.com/v1/forecast', params)
      .pipe(
        map(({ hourly, daily }) => {
          if (!hourly || !daily) return undefined;

          return {
            hourly: hourly.time.map((time, index) => ({
              time,
              temperature: hourly.temperature_2m[index],
              apparentTemperature: hourly.apparent_temperature[index],
              humidity: hourly.relative_humidity_2m[index],
              weatherCode: hourly.weather_code[index],
              precipitationProbability: hourly.precipitation_probability[index],
              precipitation: hourly.precipitation[index],
              windSpeed: hourly.wind_speed_10m[index],
              isDay: hourly.is_day[index] === 1,
            })),
            daily: daily.time.map((date, index) => ({
              date,
              weatherCode: daily.weather_code[index],
              maxTemperature: daily.temperature_2m_max[index],
              minTemperature: daily.temperature_2m_min[index],
              precipitationProbability: daily.precipitation_probability_max[index],
              precipitationSum: daily.precipitation_sum[index],
              sunrise: daily.sunrise[index],
              sunset: daily.sunset[index],
              uvIndex: daily.uv_index_max[index],
            })),
          };
        }),
      );
  }
}
