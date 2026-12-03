'use client';

import { useEffect, useRef, useState } from 'react';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Place } from '../lib/types';
import { placeFromMap } from '../lib/map-coordinates';
import styles from './weather-map.module.css';

type Props = { place: Place; onChoose: (place: Place) => void };

export default function WeatherMapCanvas({ place, onChoose }: Props) {
  const element = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const marker = useRef<L.CircleMarker | null>(null);
  const choose = useRef(onChoose);
  const [tileError, setTileError] = useState(false);

  useEffect(() => { choose.current = onChoose; }, [onChoose]);

  useEffect(() => {
    if (!element.current) return;
    const instance = L.map(element.current, {
      minZoom: 2,
      maxZoom: 18,
      scrollWheelZoom: false,
      worldCopyJump: true,
    }).setView([0, 0], 5);
    map.current = instance;

    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    });
    tiles.on('loading', () => setTileError(false));
    tiles.on('tileerror', () => setTileError(true));
    tiles.addTo(instance);

    marker.current = L.circleMarker([0, 0], {
      radius: 9,
      color: '#ffffff',
      weight: 3,
      fillColor: '#1976d2',
      fillOpacity: 1,
      interactive: false,
    }).addTo(instance);

    instance.on('click', (event: L.LeafletMouseEvent) => {
      const selected = placeFromMap(event.latlng.lat, event.latlng.lng);
      if (selected) choose.current(selected);
    });

    const observer = new ResizeObserver(() => instance.invalidateSize({ pan: false }));
    observer.observe(element.current);
    return () => {
      observer.disconnect();
      instance.remove();
      map.current = null;
      marker.current = null;
    };
  }, []);

  useEffect(() => {
    const instance = map.current;
    if (!instance) return;
    // Web Mercator cannot display the exact poles, but weather requests retain the original coordinates.
    const latitude = Math.max(-85.0511, Math.min(85.0511, place.latitude));
    const point: L.LatLngTuple = [latitude, place.longitude];
    marker.current?.setLatLng(point);
    instance.setView(point, instance.getZoom(), { animate: false });
  }, [place.latitude, place.longitude]);

  return (
    <>
      <div ref={element} className={styles.map} role="region" aria-label="Interactive world map" />
      {tileError && <p role="status" className={styles.warning}>Some map tiles could not load. Try again later; location search and weather still work independently.</p>}
    </>
  );
}
