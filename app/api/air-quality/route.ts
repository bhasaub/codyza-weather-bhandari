import type { NextRequest } from 'next/server';
import { weatherEndpoint } from '../../../lib/server/gateway';
import { weatherParams } from '../../../lib/server/request-params';
import { getAirQuality } from '../../../lib/server/open-meteo';
export const dynamic = 'force-dynamic';
export function GET(request: NextRequest) {
    return weatherEndpoint(request, 'air-quality', () => {
        const { coords, key } = weatherParams(request.nextUrl.searchParams);
        return { key, ttl: 900, load: () => getAirQuality(coords) };
    });
}
