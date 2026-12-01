import type { Weather } from '../lib/types';
import { displayValue, forecastStart, symbol } from '../lib/weather';

export function HourlyForecast({weather}: {weather: Weather}) {
  const h = weather.hourly;
  const start = forecastStart(h.time, weather.current.time);
  return <section className="panel"><h2>Hourly forecast</h2><div className="hourly">{h.time.slice(start, start + 24).map((time, i) => {
    const hour = start + i;
    return <div key={`${time}:${i}`}><small>{time.slice(11)}</small><span>{symbol(h.weather_code[hour], h.is_day[hour] !== 0)}</span><b>{displayValue(h.temperature_2m[hour], '°')}</b><small>💧 {displayValue(h.precipitation_probability[hour], '%')}</small></div>;
  })}</div>{start === h.time.length && <p>No upcoming hourly forecast available.</p>}</section>;
}

export function DailyForecast({weather}: {weather: Weather}) {
  const d = weather.daily;
  return <section className="panel"><h2>{d.time.length}-day forecast</h2>{d.time.map((time, i) => <div className="forecast" key={time}>
    <span>{new Date(time + 'T12:00:00Z').toLocaleDateString('en-US', {weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC'})}</span>
    <span>{symbol(d.weather_code[i])}</span><span>💧 {displayValue(d.precipitation_probability_max[i], '%')}</span><span>{displayValue(d.temperature_2m_min[i], '°')} / <b>{displayValue(d.temperature_2m_max[i], '°')}</b></span>
  </div>)}</section>;
}
