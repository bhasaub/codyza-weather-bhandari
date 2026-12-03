import type { NextRequest } from 'next/server';
import { weatherEndpoint } from '../../../lib/server/gateway';
import { weatherParams } from '../../../lib/server/request-params';
import { getWeather } from '../../../lib/server/open-meteo';
export const dynamic = 'force-dynamic';
export function GET(request: NextRequest) {
    return weatherEndpoint(request, 'weather', () => {
        const { coords, unit, key } = weatherParams(request.nextUrl.searchParams);
        return { key, ttl: 300, load: () => getWeather(coords, unit) };
    });
}
