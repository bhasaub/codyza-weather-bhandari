'use client';
import { useEffect, useState } from 'react';
import { addRecent, isPlace, samePlace, toggleFavorite } from '../lib/locations';
import type { Place } from '../lib/types';

function readPlaces(key: string): Place[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(data) ? data.filter(isPlace) : [];
  } catch { return []; }
}

export function useSavedLocations() {
  const [favorites, setFavorites] = useState<Place[]>([]);
  const [recent, setRecent] = useState<Place[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    setFavorites(readPlaces('favorites'));
    setRecent(readPlaces('recent'));
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem('favorites', JSON.stringify(favorites));
      localStorage.setItem('recent', JSON.stringify(recent));
      setError('');
    } catch { setError('Browser storage is unavailable. Locations may not survive a reload.'); }
  }, [ready, favorites, recent]);
  return {
    favorites, recent, ready, error,
    isSaved: (place: Place) => favorites.some(p => samePlace(p, place)),
    toggle: (place: Place) => setFavorites(old => toggleFavorite(old, place)),
    remember: (place: Place) => setRecent(old => addRecent(old, place)),
  };
}
