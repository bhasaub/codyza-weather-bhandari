import { NextResponse } from 'next/server';
import { adminAccess } from '../../../lib/server/admin';
export const dynamic = 'force-dynamic';
export async function GET() {
    const { status, db } = await adminAccess();
    if (!db)
        return NextResponse.json({ error: 'Admin access required or database unavailable' }, { status, headers: { 'Cache-Control': 'no-store' } });
    const { error } = await db.from('api_cache').select('key', { head: true }).limit(1);
    return NextResponse.json({ api: 'ok', database: error ? 'unavailable' : 'ok' }, { status: error ? 503 : 200, headers: { 'Cache-Control': 'no-store' } });
}
