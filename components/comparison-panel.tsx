'use client';
import { useState } from 'react';
import type { Place, Unit } from '../lib/types';
import { useLocationSearch } from '../hooks/use-location-search';
import { useWeather } from '../hooks/use-weather';
import { placeKey } from '../lib/analytics';
import { condition, displayValue } from '../lib/weather';
import { browserClient } from '../lib/supabase/browser';
function CityCard({ place, unit, onRemove }: {
    place: Place;
    unit: Unit;
    onRemove?: () => void;
}) { const { data, loading, error, retry } = useWeather(place, unit); return <div className="trend"><div className="row"><h3>{place.name}</h3>{onRemove && <button onClick={onRemove} aria-label={`Remove ${place.name}`}>×</button>}</div>{loading && <p>Loading…</p>}{error && <p role="alert">{error} <button onClick={retry}>Retry</button></p>}{data && <><strong>{displayValue(data.current.temperature_2m, data.current_units.temperature_2m)}</strong><p>{condition(data.current.weather_code)}</p><p>Wind: {displayValue(data.current.wind_speed_10m, data.current_units.wind_speed_10m)}</p><p>Humidity: {displayValue(data.current.relative_humidity_2m, '%')}</p><small>{data.current.time} · {data.timezone}</small></>}</div>; }
export function ComparisonPanel({ place, unit, userId, initial = [] }: {
    place: Place;
    unit: Unit;
    userId: string | null;
    initial?: Place[];
}) {
    const [others, setOthers] = useState<Place[]>(initial), [query, setQuery] = useState(''), [message, setMessage] = useState('');
    const { results, error } = useLocationSearch(query);
    const places = [place, ...others.filter(p => placeKey(p) !== placeKey(place))].slice(0, 4);
    async function save() { const db = browserClient(); if (!db || !userId)
        return; const { error } = await db.from('saved_comparisons').insert({ user_id: userId, title: places.map(p => p.name).join(' / ').slice(0, 120), places }); setMessage(error ? 'Could not save comparison.' : 'Comparison saved to your account.'); }
    return <section className="panel"><h2>Compare cities</h2><p>Compare up to four locations using the same units.</p><input className="extended-input" aria-label="Search comparison city" placeholder="Add a city…" value={query} maxLength={100} onChange={e => setQuery(e.target.value)}/>{error && <p role="alert">{error}</p>}{query && <div className="chips">{results.map(p => <button key={placeKey(p)} disabled={places.length >= 4 || places.some(x => placeKey(x) === placeKey(p))} onClick={() => { setOthers(old => [...old, p].slice(0, 3)); setQuery(''); }}>{p.name} {p.country}</button>)}</div>}<div className="trend-grid">{places.map((p, i) => <CityCard key={placeKey(p)} place={p} unit={unit} onRemove={i ? () => setOthers(old => old.filter(x => placeKey(x) !== placeKey(p))) : undefined}/>)}</div>{userId && places.length > 1 && <button onClick={save}>Save comparison</button>}{message && <p role="status">{message}</p>}</section>;
}
