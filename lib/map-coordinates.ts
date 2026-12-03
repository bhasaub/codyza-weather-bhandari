import type { Place } from './types';

export function placeFromMap(latitude: number, longitude: number): Place | null {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90) {
    return null;
  }

  // Leaflet can report longitudes outside the normal range after panning around the world.
  const wrapped = ((longitude + 180) % 360 + 360) % 360 - 180;
  const lat = Number(latitude.toFixed(4));
  const lon = Number(wrapped.toFixed(4));
  return {
    name: `${lat.toFixed(4)}, ${lon.toFixed(4)}`,
    latitude: lat === 0 ? 0 : lat,
    longitude: lon === 0 ? 0 : lon,
  };
}
