import { NextRequest, NextResponse } from 'next/server';
import { sessionClient } from '../../../lib/supabase/server';
export async function GET(request: NextRequest) {
    const code = request.nextUrl.searchParams.get('code');
    const next = request.nextUrl.searchParams.get('next') === '/reset-password' ? '/reset-password' : '/account';
    const db = await sessionClient();
    if (code && db) {
        const { error } = await db.auth.exchangeCodeForSession(code);
        if (!error)
            return NextResponse.redirect(new URL(next, request.url));
    }
    return NextResponse.redirect(new URL('/account?authError=1', request.url));
}
