import type { Weather } from '../lib/types';
import { chartPoints } from '../lib/analytics';
import { forecastStart, displayValue } from '../lib/weather';
function Trend({ title, values, times, unit, color }: {
    title: string;
    values: (number | null)[];
    times: string[];
    unit: string;
    color: string;
}) {
    const valid = values.filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    return <div className="trend"><h3>{title}</h3>{valid.length ? <><p>{displayValue(Math.min(...valid), unit)} – {displayValue(Math.max(...valid), unit)}</p><svg viewBox="-3 -8 306 116" role="img" aria-label={`${title} over the next 24 hours`}><path d="M0 0H300 M0 50H300 M0 100H300" stroke="currentColor" opacity=".15" fill="none"/>{chartPoints(values, 300, 100).map((p, i) => <polyline key={i} points={p} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"/>)}</svg><div className="row"><small>{times[0]?.slice(11)}</small><small>{times.at(-1)?.slice(11)}</small></div><details><summary>View exact hourly values</summary><div className="hourly">{times.map((t, i) => <div key={`${t}:${i}`}><small>{t.slice(11)}</small>{displayValue(values[i], unit)}</div>)}</div></details></> : <p>Data unavailable.</p>}</div>;
}
export function WeatherCharts({ weather }: {
    weather: Weather;
}) { const h = weather.hourly, i = forecastStart(h.time, weather.current.time), times = h.time.slice(i, i + 24); return <section className="panel"><h2>24-hour weather trends</h2><div className="trend-grid"><Trend title="Temperature" values={h.temperature_2m.slice(i, i + 24)} times={times} unit={weather.current_units.temperature_2m} color="#ffcc7d"/><Trend title="Wind speed" values={h.wind_speed_10m.slice(i, i + 24)} times={times} unit={weather.current_units.wind_speed_10m} color="#79ddcf"/><Trend title="Rain probability" values={h.precipitation_probability.slice(i, i + 24)} times={times} unit="%" color="#83bfff"/></div></section>; }
