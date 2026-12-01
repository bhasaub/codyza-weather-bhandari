import type { Place } from './types';

export const defaultPlace: Place = {
  name: 'Fort Worth', latitude: 32.7555, longitude: -97.3308, country: 'United States',
};

export function parseCoordinates(lat: string | null, lon: string | null) {
  if (!lat?.trim() || !lon?.trim()) return null;
  const latitude = Number(lat), longitude = Number(lon);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  return { latitude, longitude };
}

export function coordinatesFromSearch(query: string): Place | null {
  const match = query.match(/^\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)\s*$/);
  if (!match) return null;
  const coords = parseCoordinates(match[1], match[2]);
  return coords ? { name: `${coords.latitude}, ${coords.longitude}`, ...coords } : null;
}

export function samePlace(a: Place, b: Place) {
  return a.latitude === b.latitude && a.longitude === b.longitude;
}

export function addRecent(places: Place[], place: Place, limit = 6) {
  return [place, ...places.filter(p => !samePlace(p, place))].slice(0, limit);
}

export function toggleFavorite(places: Place[], place: Place) {
  return places.some(p => samePlace(p, place))
    ? places.filter(p => !samePlace(p, place)) : [...places, place];
}

export function isPlace(value: unknown): value is Place {
  if (typeof value !== 'object' || value === null) return false;
  const p = value as Partial<Place>;
  return typeof p.name === 'string' && p.name.length > 0 &&
    typeof p.latitude === 'number' && Number.isFinite(p.latitude) && Math.abs(p.latitude) <= 90 &&
    typeof p.longitude === 'number' && Number.isFinite(p.longitude) && Math.abs(p.longitude) <= 180 &&
    (p.country === undefined || typeof p.country === 'string') &&
    (p.admin1 === undefined || typeof p.admin1 === 'string');
}

export function validSearch(query: string) {
  const text = query.trim();
  return text.length >= 2 && text.length <= 100;
}
