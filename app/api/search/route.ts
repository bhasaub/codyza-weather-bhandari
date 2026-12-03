import type { NextRequest } from 'next/server';
import { weatherEndpoint, RequestError } from '../../../lib/server/gateway';
import { validSearch, coordinatesFromSearch, isPlace } from '../../../lib/locations';
import { searchPlaces } from '../../../lib/server/open-meteo';
import { indexedPlaces } from '../../../lib/server/search-index';
export const dynamic = 'force-dynamic';
export function GET(request: NextRequest) {
    return weatherEndpoint(request, 'search', () => {
        const query = request.nextUrl.searchParams.get('q')?.trim() ?? '';
        if (!validSearch(query))
            throw new RequestError(400, 'Enter 2–100 characters.');
        return { key: query.toLowerCase(), ttl: 3600, load: async () => {
                const coordinate = coordinatesFromSearch(query);
                if (coordinate)
                    return [coordinate];
                const indexed = indexedPlaces(query);
                try {
                    const matches = [...indexed, ...await searchPlaces(query)];
                    return matches.filter((p, i) => matches.findIndex(x => x.latitude === p.latitude && x.longitude === p.longitude) === i).slice(0, 10);
                }
                catch (error) {
                    if (indexed.length)
                        return indexed;
                    throw error;
                }
            }, label: payload => Array.isArray(payload) && isPlace(payload[0]) && !coordinatesFromSearch(query) ? payload[0].name.slice(0, 100) : null };
    });
}
