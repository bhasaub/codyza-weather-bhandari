import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
export async function sessionClient() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key)
        return null;
    const store = await cookies();
    return createServerClient(url, key, { cookies: {
            getAll: () => store.getAll(),
            setAll: (values) => { try {
                values.forEach(({ name, value, options }) => store.set(name, value, options));
            }
            catch { /* Server components cannot write cookies; proxy refreshes them. */ } },
        } });
}
export function serviceClient() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key)
        return null;
    return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
