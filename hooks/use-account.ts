'use client';
import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { browserClient } from '../lib/supabase/browser';
export function useAccount(trackActivity = false) {
    const [user, setUser] = useState<User | null>(null);
    const [ready, setReady] = useState(false);
    useEffect(() => {
        const db = browserClient();
        if (!db) {
            setReady(true);
            return;
        }
        let live = true;
        const { data: { subscription } } = db.auth.onAuthStateChange((_event, session) => { if (live) {
            setUser(session?.user ?? null);
            setReady(true);
        } });
        return () => { live = false; subscription.unsubscribe(); };
    }, []);
    useEffect(() => {
        const db = browserClient();
        if (!trackActivity || !db || !user?.id)
            return;
        const touch = () => { if (document.visibilityState === 'visible')
            void db.from('profiles').upsert({ user_id: user.id, last_seen: new Date().toISOString() }).then(() => { }); };
        touch();
        const timer = setInterval(touch, 300000);
        return () => clearInterval(timer);
    }, [user?.id, trackActivity]);
    return { user, ready, configured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) };
}
