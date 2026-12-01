import type { Unit } from '../types';
import { isPlace } from '../locations';

type Coordinates = {latitude: number; longitude: number};

async function providerJson(host: string, path: string, params: Record<string, string>, revalidate: number) {
  const url = new URL(path, host);
  url.search = new URLSearchParams(params).toString();
  const response = await fetch(url, {next: {revalidate}, signal: AbortSignal.timeout(12_000)});
  if (!response.ok) throw new Error(`Provider returned ${response.status}`);
  return response.json();
}

function locationParams(coords: Coordinates) {
  return {latitude: coords.latitude.toFixed(3), longitude: coords.longitude.toFixed(3), timezone: 'auto'};
}

export async function getWeather(coords: Coordinates, unit: Unit) {
  const imperial = unit === 'imperial';
  const data = await providerJson('https://api.open-meteo.com', '/v1/forecast', {
    ...locationParams(coords), forecast_days: '14',
    temperature_unit: imperial ? 'fahrenheit' : 'celsius', wind_speed_unit: imperial ? 'mph' : 'kmh', precipitation_unit: imperial ? 'inch' : 'mm',
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m',
    hourly: 'temperature_2m,precipitation_probability,visibility,uv_index,wind_speed_10m,weather_code,is_day',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max',
  }, 300);
  if (typeof data?.timezone !== 'string' || !data.current || !data.current_units || !Array.isArray(data.hourly?.time) || !Array.isArray(data.daily?.time) || !Array.isArray(data.hourly?.is_day)) throw new Error('Invalid provider response');
  return data;
}

export async function getAirQuality(coords: Coordinates) {
  const data = await providerJson('https://air-quality-api.open-meteo.com', '/v1/air-quality', {
    ...locationParams(coords), current: 'us_aqi,pm2_5,pm10,ozone',
  }, 900);
  if (!data?.current || !data.current_units) throw new Error('Invalid provider response');
  return data;
}

export async function searchPlaces(query: string) {
  const data = await providerJson('https://geocoding-api.open-meteo.com', '/v1/search', {
    name: query, count: '8', language: 'en', format: 'json',
  }, 3600);
  return Array.isArray(data?.results) ? data.results.filter(isPlace) : [];
}
