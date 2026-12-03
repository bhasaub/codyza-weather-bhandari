import { weatherTheme } from '../lib/analytics';
import { useClock } from '../hooks/use-clock';
import type { Place, Weather } from '../lib/types';
import { condition, displayValue, symbol } from '../lib/weather';
type Props = {
    place: Place;
    weather: Weather | null;
    loading: boolean;
    error: string;
    retry: () => void;
    saved: boolean;
    onSave: () => void;
    storageReady: boolean;
};
export function CurrentWeather({ place, weather, loading, error, retry, saved, onSave, storageReady }: Props) {
    const clock = useClock();
    const c = weather?.current;
    return <section className={`panel hero theme-${weatherTheme(c?.weather_code, c?.is_day)}`}>
    <div className="row"><div><p className="eyebrow">CURRENT CONDITIONS</p><h2>{place.name}</h2>
      <p>{place.country} {weather && clock && ' · ' + clock.toLocaleTimeString('en-US', { timeZone: weather.timezone, hour: 'numeric', minute: '2-digit' })}</p></div>
      <button disabled={!storageReady} onClick={onSave}>{saved ? '★ Saved' : '☆ Save'}</button>
    </div>
    {loading && <p role="status">Loading live weather…</p>}
    {error && <p role="alert">{error}{weather && ' — showing last available reading.'} <button onClick={retry}>Retry</button></p>}
    {c && weather && <><div className="temperature"><span>{symbol(c.weather_code, c.is_day !== 0)}</span>{displayValue(c.temperature_2m == null ? null : Math.round(c.temperature_2m), weather.current_units.temperature_2m)}</div>
      <h3>{condition(c.weather_code)}</h3><p>Feels like {displayValue(c.apparent_temperature, weather.current_units.apparent_temperature)} · {c.is_day == null ? 'Day/night unavailable' : c.is_day ? 'Day' : 'Night'}</p>
      <small>Provider timestamp: {c.time} ({weather.timezone})</small></>}
  </section>;
}
