const conditions: Record<number, [string, string]> = {
  0: ['Clear sky', '☀️'], 1: ['Mainly clear', '🌤️'], 2: ['Partly cloudy', '⛅'], 3: ['Overcast', '☁️'],
  45: ['Fog', '🌫️'], 48: ['Rime fog', '🌫️'],
  51: ['Light drizzle', '🌧️'], 53: ['Drizzle', '🌧️'], 55: ['Heavy drizzle', '🌧️'],
  56: ['Freezing drizzle', '🌧️'], 57: ['Heavy freezing drizzle', '🌧️'],
  61: ['Light rain', '🌧️'], 63: ['Rain', '🌧️'], 65: ['Heavy rain', '🌧️'],
  66: ['Freezing rain', '🌧️'], 67: ['Heavy freezing rain', '🌧️'],
  71: ['Light snow', '❄️'], 73: ['Snow', '❄️'], 75: ['Heavy snow', '❄️'], 77: ['Snow grains', '❄️'],
  80: ['Light rain showers', '🌧️'], 81: ['Rain showers', '🌧️'], 82: ['Heavy rain showers', '🌧️'],
  85: ['Snow showers', '❄️'], 86: ['Heavy snow showers', '❄️'],
  95: ['Thunderstorm', '⛈️'], 96: ['Thunderstorm with hail', '⛈️'], 99: ['Thunderstorm with heavy hail', '⛈️'],
};

export function condition(code: number | null | undefined) {
  return code == null ? 'Unavailable' : conditions[code]?.[0] ?? 'Unknown condition';
}

export function symbol(code: number | null | undefined, day = true) {
  if (code === 0 && !day) return '🌙';
  return code == null ? '—' : conditions[code]?.[1] ?? '—';
}

// The provider returns local wall-clock timestamps, so compare strings rather than browser dates.
export function forecastStart(times: string[], currentTime: string) {
  const index = times.findIndex(time => time >= `${currentTime.slice(0, 13)}:00`);
  return index < 0 ? times.length : index;
}

export function displayValue(value: number | string | null | undefined, unit = '') {
  if (value == null || (typeof value === 'number' && !Number.isFinite(value))) return 'Unavailable';
  return `${value}${unit ? ` ${unit}` : ''}`;
}

export function visibility(meters: number | null | undefined, imperial: boolean) {
  if (meters == null || !Number.isFinite(meters)) return 'Unavailable';
  return `${(meters / (imperial ? 1609.344 : 1000)).toFixed(1)} ${imperial ? 'mi' : 'km'}`;
}
