'use client';

import dynamic from 'next/dynamic';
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

export function WeatherMap({ place, weather, onChoose }: Props) {
  const temperature = weather?.current.temperature_2m;
  const unit = weather?.current_units.temperature_2m ?? '';

  return (
    <section className="panel" aria-labelledby="weather-map-heading">
      <div className="row">
        <div>
          <h2 id="weather-map-heading">Explore the world</h2>
          <p className={styles.description}>Select a point on the map to see its weather, or use the location search above.</p>
        </div>
        <span className={styles.selection} aria-live="polite">
          {place.name}{temperature != null ? ` · ${Math.round(temperature)}${unit}` : ''}
        </span>
      </div>
      <MapCanvas place={place} onChoose={onChoose} />
      <p className={styles.hint}>Drag to explore. Use + and − to zoom. The blue marker shows your selected location.</p>
    </section>
  );
}
