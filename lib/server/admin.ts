import 'server-only';
import { sessionClient, serviceClient } from '../supabase/server';
export async function adminAccess() {
    const auth = await sessionClient();
    const db = serviceClient();
    if (!auth || !db)
        return { status: 503 as const, db: null };
    const { data: { user } } = await auth.auth.getUser();
    if (!user)
        return { status: 401 as const, db: null };
    const { data, error } = await db.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle();
    if (error)
        return { status: 503 as const, db: null };
    if (!data)
        return { status: 403 as const, db: null };
    return { status: 200 as const, db };
}
