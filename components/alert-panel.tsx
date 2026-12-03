'use client';
import { useResource } from '../hooks/use-resource';
import type { Place } from '../lib/types';
import type { Alerts } from '../lib/extended-types';
export function AlertPanel({ place }: {
    place: Place;
}) {
    const { data, loading, error, retry } = useResource<Alerts>(`/api/alerts?lat=${place.latitude}&lon=${place.longitude}`, 300000);
    return <section className="panel"><h2>Severe weather alerts</h2>{loading && <p role="status">Checking official alerts…</p>}{error && <p role="alert">{error} <button onClick={retry}>Retry</button></p>}{data && <><p>{data.source} · {data.note}</p>{data.supported && data.alerts.length === 0 && <p>{error ? 'Last available check reported no alerts.' : 'No active alerts reported at the last check.'}</p>}{data.alerts.map(a => <details className="alert-item" key={a.id}><summary>{a.severity} · {a.title}</summary><p style={{ whiteSpace: 'pre-wrap' }}>{a.description}</p><p style={{ whiteSpace: 'pre-wrap' }}>{a.instruction}</p>{a.expires && <small>Expires: {a.expires}</small>}</details>)}</>}</section>;
}
