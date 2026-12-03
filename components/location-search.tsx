'use client';
import { useState } from 'react';
import { useLocationSearch } from '../hooks/use-location-search';
import { coordinatesFromSearch } from '../lib/locations';
import type { Place } from '../lib/types';
export function LocationSearch({ onChoose, recent }: {
    onChoose: (place: Place) => void;
    recent: Place[];
}) {
    const [query, setQuery] = useState('');
    const [locationError, setLocationError] = useState('');
    const { results, error } = useLocationSearch(query);
    function choose(place: Place) {
        setQuery('');
        setLocationError('');
        onChoose(place);
    }
    function locate() {
        setLocationError('');
        if (!navigator.geolocation) {
            setLocationError('Geolocation unavailable');
            return;
        }
        navigator.geolocation.getCurrentPosition(position => choose({ name: 'Current location', latitude: position.coords.latitude, longitude: position.coords.longitude }), () => setLocationError('Location permission denied or unavailable'), { timeout: 10000 });
    }
    return <section className="intro">
    <p className="eyebrow">GLOBAL WEATHER INTELLIGENCE</p><h1>Weather, wherever you are.</h1>
    <form className="search" onSubmit={event => {
            event.preventDefault();
            const place = coordinatesFromSearch(query) ?? results[0];
            if (place)
                choose(place);
            else
                setLocationError('Choose a matching location or enter valid coordinates.');
        }}>
      <input aria-label="Search location" placeholder="Search city, country, airport, postal code or coordinates…" value={query} maxLength={100} onChange={e => { setQuery(e.target.value); setLocationError(''); }}/>
      <button type="submit">Search</button><button type="button" onClick={locate}>◎ My location</button>
    </form>
    {query && results.length > 0 && <div className="results">{results.map((p, i) => <button key={`${p.latitude}:${p.longitude}:${i}`} onClick={() => choose(p)}>{p.name} · {p.admin1} {p.country}</button>)}</div>}
    {(locationError || error) && <p role="status">{locationError || error}</p>}
    <div className="chips">{recent.map(p => <button key={`${p.latitude}:${p.longitude}`} onClick={() => choose(p)}>{p.name}</button>)}</div>
  </section>;
}
