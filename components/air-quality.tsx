'use client';
import { useAirQuality } from '../hooks/use-weather';
import type { Place } from '../lib/types';
import { displayValue } from '../lib/weather';

export function AirQualityPanel({place}: {place: Place}) {
  const {data, error, loading, retry} = useAirQuality(place);
  const metrics = [['US AQI', 'us_aqi'], ['PM2.5', 'pm2_5'], ['PM10', 'pm10'], ['Ozone', 'ozone']] as const;
  return <section className="panel"><h2>Air quality</h2>
    {loading && <p role="status">Loading air quality…</p>}
    {error && <p role="alert">{error}{data && ' — showing last available reading.'} <button onClick={retry}>Retry</button></p>}
    {data && <div className="metrics">{metrics.map(([label, key]) => <div className="metric" key={key}><small>{label}</small><strong>{displayValue(data.current[key], data.current_units[key])}</strong></div>)}</div>}
    <small>Source: Open-Meteo / CAMS modeled air quality.</small>
  </section>;
}
