import 'server-only';
import { createHmac } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { serviceClient } from '../supabase/server';
type Cached = {
    payload: unknown;
    expires: number;
};
const localCache = new Map<string, Cached>();
const localRate = new Map<string, {
    count: number;
    window: number;
}>();
const pending = new Map<string, Promise<unknown>>();
export class RequestError extends Error {
    constructor(public status: number, message: string) { super(message); }
}
const configured = () => Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_SERVICE_ROLE_KEY);
const localAllowed = () => !configured() && !process.env.VERCEL && process.env.REQUIRE_DATABASE !== 'true';
async function allow(bucket: string, limit: number, seconds: number) {
    const db = serviceClient();
    if (db) {
        const { data, error } = await db.rpc('take_quota', { p_bucket: bucket, p_limit: limit, p_seconds: seconds });
        if (error)
            throw new RequestError(503, 'Rate limiter unavailable. Try later.');
        return data === true;
    }
    if (!localAllowed())
        throw new RequestError(503, 'Database configuration is required.');
    const window = Math.floor(Date.now() / (seconds * 1000));
    const key = `${seconds}:${bucket}`;
    if (localRate.size > 5000)
        for (const [k, v] of localRate)
            if (k.startsWith(`${seconds}:`) && v.window < window)
                localRate.delete(k);
    const previous = localRate.get(key);
    const count = previous?.window === window ? previous.count + 1 : 1;
    localRate.set(key, { count, window });
    return count <= limit;
}
async function cached(key: string, ttl: number, loader: () => Promise<unknown>) {
    const db = serviceClient();
    if (db) {
        const { data, error } = await db.from('api_cache').select('payload').eq('key', key).gt('expires_at', new Date().toISOString()).maybeSingle();
        if (error)
            throw new RequestError(503, 'Cache unavailable.');
        if (data)
            return { payload: data.payload, hit: true };
    }
    else {
        const entry = localCache.get(key);
        if (entry && entry.expires > Date.now())
            return { payload: entry.payload, hit: true };
    }
    const existing = pending.get(key);
    if (existing)
        return { payload: await existing, hit: true };
    const promise = (async () => {
        if (!await allow('provider-global', 600, 86400))
            throw new RequestError(429, 'Daily provider budget reached. Try again tomorrow.');
        const payload = await loader();
        if (db) {
            const { error } = await db.from('api_cache').upsert({ key, payload, expires_at: new Date(Date.now() + ttl * 1000).toISOString() });
            if (error)
                throw new RequestError(503, 'Could not store cached response.');
        }
        else {
            if (localCache.size >= 400)
                localCache.delete(localCache.keys().next().value!);
            localCache.set(key, { payload, expires: Date.now() + ttl * 1000 });
        }
        return payload;
    })();
    pending.set(key, promise);
    try {
        return { payload: await promise, hit: false };
    }
    finally {
        pending.delete(key);
    }
}
type Job = {
    key: string;
    ttl: number;
    load: () => Promise<unknown>;
    label?: (payload: unknown) => string | null;
};
export async function weatherEndpoint(request: NextRequest, endpoint: string, makeJob: () => Job) {
    const db = serviceClient();
    const start = Date.now();
    let status = 200, hit: boolean | null = null, label: string | null = null;
    let body: unknown;
    try {
        const secret = process.env.RATE_LIMIT_SECRET;
        if (db && !secret)
            throw new RequestError(503, 'Rate limiter is not configured.');
        // Vercel sets this header; other deployments must supply a trusted proxy header.
        const ip = (process.env.VERCEL ? request.headers.get('x-vercel-forwarded-for') || request.headers.get('x-forwarded-for') : process.env.TRUSTED_IP_HEADER ? request.headers.get(process.env.TRUSTED_IP_HEADER) : null)?.split(',')[0]?.trim() || 'unknown';
        const bucket = createHmac('sha256', secret || 'local-dev').update(ip).digest('hex');
        if (!await allow('global-http', 180, 60) || !await allow(`client:${bucket}`, 60, 60))
            throw new RequestError(429, 'Too many requests. Please wait a minute.');
        const job = makeJob();
        const result = await cached(`${endpoint}:${job.key}`, job.ttl, job.load);
        body = result.payload;
        hit = result.hit;
        label = job.label?.(body) ?? null;
    }
    catch (error) {
        status = error instanceof RequestError ? error.status : 502;
        body = { error: error instanceof RequestError ? error.message : 'Weather data provider unavailable. Please retry.' };
    }
    if (db && status !== 429) {
        const { error } = await db.from('api_usage_logs').insert({ endpoint, status, cache_hit: hit, location_name: label, duration_ms: Date.now() - start });
        if (error)
            console.error('Could not write API usage log');
    }
    return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store', ...(status === 429 ? { 'Retry-After': '60' } : {}) } });
}
