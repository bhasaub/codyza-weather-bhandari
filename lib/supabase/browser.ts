'use client';
import { createBrowserClient } from '@supabase/ssr';
const initBrowser = (url: string, key: string) => createBrowserClient(url, key);
let client: ReturnType<typeof initBrowser> | undefined;
export function browserClient() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (typeof window === 'undefined' || !url || !key)
        return null;
    return client ??= initBrowser(url, key);
}
