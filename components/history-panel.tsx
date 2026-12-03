'use client';
import { useEffect, useState } from 'react';
import type { Place, Unit } from '../lib/types';
import type { History } from '../lib/extended-types';
import { useResource } from '../hooks/use-resource';
import { displayValue } from '../lib/weather';
function Result({ place, unit, date }: {
    place: Place;
    unit: Unit;
    date: string;
}) { const { data, loading, error, retry } = useResource<History>(`/api/history?lat=${place.latitude}&lon=${place.longitude}&unit=${unit}&date=${date}`, 3600000); return <>{loading && <p role="status">Loading archive…</p>}{error && <p role="alert">{error} <button onClick={retry}>Retry</button></p>}{data && <div className="chips"><span>High: {displayValue(data.max, data.units.temperature_2m_max)}</span><span>Low: {displayValue(data.min, data.units.temperature_2m_min)}</span><span>Rain: {displayValue(data.rain, data.units.precipitation_sum)}</span><span>Max wind: {displayValue(data.wind, data.units.wind_speed_10m_max)}</span></div>}</>; }
export function HistoryPanel({ place, unit }: {
    place: Place;
    unit: Unit;
}) { const [date, setDate] = useState(''), [selected, setSelected] = useState(''), [maxDate, setMaxDate] = useState(''); useEffect(() => setMaxDate(new Date(Date.now() - 86400000).toISOString().slice(0, 10)), []); return <section className="panel"><h2>Historical weather · {place.name}</h2><p>Daily archive data (reanalysis). Recent days may not be available yet.</p><form className="search" onSubmit={e => { e.preventDefault(); setSelected(date); }}><input aria-label="Historical date" type="date" min="1940-01-01" max={maxDate || undefined} required value={date} onChange={e => setDate(e.target.value)}/><button>View day</button></form>{selected && <Result key={selected} place={place} unit={unit} date={selected}/>}</section>; }
