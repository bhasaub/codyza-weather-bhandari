export type Unit = 'imperial' | 'metric';

export type Place = {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
};

type Value = number | null;
export type Weather = {
  timezone: string;
  current: {
    time: string;
    temperature_2m: Value;
    apparent_temperature: Value;
    relative_humidity_2m: Value;
    is_day: Value;
    precipitation: Value;
    weather_code: Value;
    cloud_cover: Value;
    surface_pressure: Value;
    wind_speed_10m: Value;
    wind_direction_10m: Value;
  };
  current_units: Record<string, string>;
  hourly: {
    time: string[];
    temperature_2m: Value[];
    precipitation_probability: Value[];
    visibility: Value[];
    uv_index: Value[];
    wind_speed_10m: Value[];
    weather_code: Value[];
    is_day: Value[];
  };
  daily: {
    time: string[];
    weather_code: Value[];
    temperature_2m_max: Value[];
    temperature_2m_min: Value[];
    sunrise: (string | null)[];
    sunset: (string | null)[];
    precipitation_probability_max: Value[];
  };
};

export type AirQuality = {
  current: Record<'us_aqi' | 'pm2_5' | 'pm10' | 'ozone', Value>;
  current_units: Record<string, string>;
};
