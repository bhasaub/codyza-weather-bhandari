import { NextResponse } from 'next/server';
import { adminAccess } from '../../../lib/server/admin';
export const dynamic = 'force-dynamic';
export async function GET() {
    const { status, db } = await adminAccess();
    if (!db)
        return NextResponse.json({ error: 'Admin access required or database unavailable' }, { status, headers: { 'Cache-Control': 'no-store' } });
    const { data, error } = await db.rpc('admin_stats');
    return NextResponse.json(error ? { error: 'Metrics unavailable' } : data, { status: error ? 503 : 200, headers: { 'Cache-Control': 'no-store' } });
}
