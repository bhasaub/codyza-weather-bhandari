import type { NextRequest } from 'next/server';
import { weatherEndpoint } from '../../../lib/server/gateway';
import { weatherParams } from '../../../lib/server/request-params';
import { getAlerts } from '../../../lib/server/alerts';
export const dynamic = 'force-dynamic';
export function GET(request: NextRequest) {
    return weatherEndpoint(request, 'alerts', () => {
        const { coords, key } = weatherParams(request.nextUrl.searchParams);
        return { key, ttl: 300, load: () => getAlerts(coords) };
    });
}
