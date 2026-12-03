'use client';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useResource } from '../hooks/use-resource';
import type { Radar } from '../lib/extended-types';
import type { Place, Weather } from '../lib/types';
import styles from './weather-map.module.css';
const MapCanvas = dynamic(() => import('./weather-map-canvas'), {
    ssr: false,
    loading: () => <div className={styles.placeholder} role="status">Loading interactive map…</div>,
});
type Props = {
    place: Place;
    weather: Weather | null;
    onChoose: (place: Place) => void;
};
function RadarMap({ place, onChoose }: {
    place: Place;
    onChoose: (place: Place) => void;
}) {
    const { data, loading, error, retry } = useResource<Radar>('/api/radar', 300000);
    const [enabled, setEnabled] = useState(false), [frame, setFrame] = useState<number | null>(null);
    const frames = data?.frames ?? [];
    const selected = frames.find(f => f.time === frame) ?? frames.at(-1);
    return <><div className="chips"><button aria-pressed={enabled} onClick={() => setEnabled(v => !v)}>{enabled ? 'Hide' : 'Show'} precipitation radar</button>{enabled && frames.length > 0 && <select aria-label="Radar frame" value={selected?.time ?? ''} onChange={e => setFrame(Number(e.target.value))}>{frames.map(f => <option key={f.time} value={f.time}>{new Date(f.time * 1000).toISOString().slice(11, 16)} UTC</option>)}</select>}</div>{enabled && loading && <p>Loading radar…</p>}{enabled && error && <p role="alert">{error} <button onClick={retry}>Retry</button></p>}{enabled && !loading && !error && !selected && <p>No radar frames available.</p>}<MapCanvas place={place} onChoose={onChoose} radarUrl={enabled ? selected?.url : undefined}/>{enabled && <p>Past radar imagery · Coverage varies; blank tiles do not mean dry weather. <a href="https://www.rainviewer.com/">Weather data by RainViewer</a>. Zoom level 7 or lower for radar.</p>}</>;
}
export function WeatherMap({ place, weather, onChoose }: Props) {
    const temperature = weather?.current.temperature_2m;
    const unit = weather?.current_units.temperature_2m ?? '';
    return (<section className="panel" aria-labelledby="weather-map-heading">
      <div className="row">
        <div>
          <h2 id="weather-map-heading">Explore the world</h2>
          <p className={styles.description}>Select a point on the map to see its weather, or use the location search above.</p>
        </div>
        <span className={styles.selection} aria-live="polite">
          {place.name}{temperature != null ? ` · ${Math.round(temperature)}${unit}` : ''}
        </span>
      </div>
      <RadarMap place={place} onChoose={onChoose}/>
      <p className={styles.hint}>Drag to explore. Use + and − to zoom. The blue marker shows your selected location.</p>
    </section>);
}
