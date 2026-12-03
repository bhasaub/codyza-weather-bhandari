import type { NextRequest } from 'next/server';
import { weatherEndpoint, RequestError } from '../../../lib/server/gateway';
import { weatherParams } from '../../../lib/server/request-params';
import { getHistory } from '../../../lib/server/open-meteo';
import { validHistoryDate } from '../../../lib/analytics';
export const dynamic = 'force-dynamic';
export function GET(request: NextRequest) {
    return weatherEndpoint(request, 'history', () => {
        const { coords, unit, key } = weatherParams(request.nextUrl.searchParams);
        const date = request.nextUrl.searchParams.get('date') ?? '';
        if (!validHistoryDate(date))
            throw new RequestError(400, 'Choose a valid past date from 1940 onwards.');
        return { key: `${key}:${date}`, ttl: 86400, load: () => getHistory(coords, unit, date) };
    });
}
