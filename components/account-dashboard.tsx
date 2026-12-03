'use client';
import { useEffect, useState } from 'react';
import { browserClient } from '../lib/supabase/browser';
import type { Place, Unit } from '../lib/types';
import type { Alerts } from '../lib/extended-types';
import { placeKey } from '../lib/analytics';
import { isPlace } from '../lib/locations';
import { useCloudLocations } from '../hooks/use-cloud-locations';
import { useAccount } from '../hooks/use-account';
import { ComparisonPanel } from './comparison-panel';
import { AccountControls } from './account-controls';
type SavedComparison = {
    id: string;
    title: string;
    places: Place[];
};
type Notice = {
    alert_id: string;
    place_key: string;
    title: string;
    created_at: string;
};
export function AccountDashboard({ userId, email, isAdmin }: {
    userId: string;
    email: string;
    isAdmin: boolean;
}) {
    useAccount(true);
    const saved = useCloudLocations(userId);
    const [enabled, setEnabled] = useState(false), [subscriptions, setSubscriptions] = useState<Place[]>([]), [comparisons, setComparisons] = useState<SavedComparison[]>([]), [notices, setNotices] = useState<Notice[]>([]), [selected, setSelected] = useState<SavedComparison | null>(null), [unit, setUnit] = useState<Unit>('imperial'), [message, setMessage] = useState(''), [revision, setRevision] = useState(0), [ready, setReady] = useState(false), [busy, setBusy] = useState(false), [checkMessage, setCheckMessage] = useState('');
    useEffect(() => {
        const db = browserClient();
        if (!db)
            return;
        let live = true;
        Promise.all([
            db.from('alert_settings').select('enabled').eq('user_id', userId).maybeSingle(),
            db.from('alert_subscriptions').select('place').eq('user_id', userId).limit(5),
            db.from('saved_comparisons').select('id,title,places').eq('user_id', userId).order('created_at', { ascending: false }).limit(50),
            db.from('notification_history').select('alert_id,place_key,title,created_at').eq('user_id', userId).order('created_at', { ascending: false }).limit(50),
        ]).then(([a, s, c, n]) => { if (!live)
            return; if (a.error || s.error || c.error || n.error) {
            setMessage('Some account data could not load.');
            return;
        } setEnabled(a.data?.enabled ?? false); setSubscriptions((s.data ?? []).map(x => x.place).filter(isPlace)); setComparisons((c.data ?? []).map(x => ({ id: x.id, title: x.title, places: Array.isArray(x.places) ? x.places.filter(isPlace) : [] }))); setNotices(n.data ?? []); setReady(true); });
        return () => { live = false; };
    }, [userId, revision]);
    useEffect(() => {
        if (!ready || !enabled || !subscriptions.length)
            return;
        const db = browserClient();
        if (!db)
            return;
        const controller = new AbortController();
        let working = false;
        async function check() {
            if (working || controller.signal.aborted || document.visibilityState !== 'visible')
                return;
            working = true;
            let failures = 0, unsupported = 0;
            try {
                for (const place of subscriptions) {
                    if (controller.signal.aborted)
                        return;
                    try {
                        const res = await fetch(`/api/alerts?lat=${place.latitude}&lon=${place.longitude}`, { signal: controller.signal });
                        if (!res.ok)
                            throw new Error('Alert request failed');
                        const data: Alerts = await res.json();
                        if (!data.supported) {
                            unsupported++;
                            continue;
                        }
                        const rows = data.alerts.map(a => ({ user_id: userId, alert_id: a.id, place_key: placeKey(place), title: `${place.name}: ${a.title}`.slice(0, 1000) }));
                        if (rows.length) {
                            const { error } = await db!.from('notification_history').upsert(rows, { onConflict: 'user_id,alert_id,place_key', ignoreDuplicates: true });
                            if (error)
                                throw error;
                        }
                    }
                    catch {
                        failures++;
                    }
                }
                if (!controller.signal.aborted) {
                    const { data, error } = await db!.from('notification_history').select('alert_id,place_key,title,created_at').eq('user_id', userId).order('created_at', { ascending: false }).limit(50);
                    if (!error && !controller.signal.aborted)
                        setNotices(data ?? []);
                    setCheckMessage(`Last in-app check: ${new Date().toLocaleTimeString()}${failures ? ` · ${failures} failed` : ''}${unsupported ? ` · ${unsupported} outside provider coverage` : ''}`);
                }
            }
            finally {
                working = false;
            }
        }
        void check();
        const timer = setInterval(check, 300000);
        return () => { controller.abort(); clearInterval(timer); };
    }, [ready, enabled, subscriptions, userId]);
    async function mutate(action: () => PromiseLike<{
        error: unknown;
    }>) { setBusy(true); try {
        const { error } = await action();
        if (error)
            setMessage('Could not save account change.');
        else {
            setMessage('Saved.');
            setRevision(v => v + 1);
        }
    }
    finally {
        setBusy(false);
    } }
    const db = ready ? browserClient() : null;
    return <><AccountControls /><h1>My weather dashboard</h1><p>{email} {isAdmin && <>· <a href="/admin">Admin dashboard</a></>}</p><section className="panel"><h2>Saved locations</h2>{!saved.ready && <p>{saved.error || 'Loading…'}</p>}{saved.favorites.length === 0 && saved.ready && <p>Save locations on the weather dashboard first.</p>}{saved.favorites.map(p => <div className="row account-row" key={placeKey(p)}><a href={`/?lat=${p.latitude}&lon=${p.longitude}&name=${encodeURIComponent(p.name)}`}>{p.name}</a><button onClick={() => void saved.toggle(p)}>Remove favorite</button>{db && <button disabled={!ready || busy || (!subscriptions.some(s => placeKey(s) === placeKey(p)) && subscriptions.length >= 5)} onClick={() => void mutate(() => subscriptions.some(s => placeKey(s) === placeKey(p)) ? db.from('alert_subscriptions').delete().eq('user_id', userId).eq('place_key', placeKey(p)) : db.from('alert_subscriptions').upsert({ user_id: userId, place_key: placeKey(p), place: p }))}>{subscriptions.some(s => placeKey(s) === placeKey(p)) ? 'Unsubscribe' : 'Subscribe to alerts'}</button>}</div>)}</section><section className="panel"><h2>Recent searches</h2><div className="chips">{saved.recent.map(p => <a className="action-link" key={placeKey(p)} href={`/?lat=${p.latitude}&lon=${p.longitude}&name=${encodeURIComponent(p.name)}`}>{p.name}</a>)}</div></section><section className="panel"><h2>Notification preferences</h2><p>Optional in-app alerts for up to five subscribed favorites. Checks run only while this account dashboard is open and visible; no email, push or background monitoring is promised.</p><label><input type="checkbox" checked={enabled} disabled={!ready || busy} onChange={e => { if (db)
        void mutate(() => db.from('alert_settings').upsert({ user_id: userId, enabled: e.target.checked })); }}/> Enable in-app alert checks</label><p>{subscriptions.length} subscriptions</p>{subscriptions.map(p => <div className="row account-row" key={placeKey(p)}><span>{p.name}</span>{db && <button disabled={busy} onClick={() => void mutate(() => db.from('alert_subscriptions').delete().eq('user_id', userId).eq('place_key', placeKey(p)))}>Unsubscribe</button>}</div>)}{checkMessage && <p role="status">{checkMessage}</p>}<h3>Notification history</h3>{!notices.length && <p>No recorded alerts.</p>}{notices.map(n => <div className="account-row" key={`${n.place_key}:${n.alert_id}`}><b>{n.title}</b><p>{new Date(n.created_at).toLocaleString()}</p></div>)}</section><section className="panel"><h2>Saved comparisons</h2>{!comparisons.length && <p>Save a comparison from the main dashboard.</p>}{comparisons.map(c => <div className="row account-row" key={c.id}><button onClick={() => setSelected(c)}>{c.title}</button>{db && <button disabled={busy} onClick={() => void mutate(() => db.from('saved_comparisons').delete().eq('user_id', userId).eq('id', c.id))}>Delete</button>}</div>)}<div className="chips"><button onClick={() => setUnit('imperial')}>°F</button><button onClick={() => setUnit('metric')}>°C</button><button onClick={() => setRevision(v => v + 1)}>Refresh saved comparisons</button></div></section>{selected?.places[0] && <ComparisonPanel key={selected.id} place={selected.places[0]} initial={selected.places.slice(1)} unit={unit} userId={userId}/>} {message && <p role="status">{message}</p>}</>;
}
