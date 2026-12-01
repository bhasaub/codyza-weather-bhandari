import type { Place } from '../lib/types';

export function SavedLocations({places, onChoose, error}: {places: Place[]; onChoose: (place: Place) => void; error: string}) {
  return <section className="panel"><h2>Saved locations</h2><div className="chips">
    {places.length ? places.map(place => <button key={`${place.latitude}:${place.longitude}`} onClick={() => onChoose(place)}>{place.name}</button>) : <p>No saved locations yet.</p>}
  </div>{error && <p role="alert">{error}</p>}<small>Saved in this browser only in this starter version.</small></section>;
}
