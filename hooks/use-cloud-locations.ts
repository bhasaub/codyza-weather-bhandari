'use client';
import { useEffect, useState } from 'react';
import { browserClient } from '../lib/supabase/browser';
import { placeKey } from '../lib/analytics';
import { isPlace } from '../lib/locations';
import type { Place } from '../lib/types';
import { useSavedLocations } from './use-saved-locations';
type CloudState = {
    id: string;
    favorites: Place[];
    recent: Place[];
    ready: boolean;
    error: string;
};
export function useCloudLocations(userId: string | null) {
    const guest = useSavedLocations();
    const [state, setState] = useState<CloudState>({ id: '', favorites: [], recent: [], ready: false, error: '' });
    const [revision, setRevision] = useState(0);
    useEffect(() => {
        const db = browserClient();
        if (!db || !userId)
            return;
        let live = true;
        Promise.all([db.from('favorites').select('place').eq('user_id', userId).order('created_at', { ascending: false }).limit(100), db.from('search_history').select('place').eq('user_id', userId).order('searched_at', { ascending: false }).limit(10)]).then(([f, r]) => {
            if (!live)
                return;
            setState({ id: userId, favorites: (f.data ?? []).map(x => x.place).filter(isPlace), recent: (r.data ?? []).map(x => x.place).filter(isPlace), ready: !f.error && !r.error, error: f.error || r.error ? 'Could not load saved account locations.' : '' });
        });
        return () => { live = false; };
    }, [userId, revision]);
    if (!userId)
        return guest;
    const current = state.id === userId ? state : { favorites: [], recent: [], ready: false, error: '' };
    const isSaved = (place: Place) => current.favorites.some(p => placeKey(p) === placeKey(place));
    async function toggle(place: Place) {
        const db = browserClient();
        if (!db || !current.ready)
            return;
        const key = placeKey(place);
        const result = isSaved(place) ? await db.from('favorites').delete().eq('user_id', userId).eq('place_key', key) : await db.from('favorites').upsert({ user_id: userId, place_key: key, place });
        if (result.error)
            setState(old => ({ ...old, error: 'Could not save location.' }));
        else
            setRevision(v => v + 1);
    }
    async function remember(place: Place) {
        const db = browserClient();
        if (!db)
            return;
        const { error } = await db.from('search_history').upsert({ user_id: userId, place_key: placeKey(place), place, searched_at: new Date().toISOString() });
        if (error)
            setState(old => ({ ...old, error: 'Could not save search history.' }));
        else
            setRevision(v => v + 1);
    }
    return { ...current, isSaved, toggle, remember };
}
