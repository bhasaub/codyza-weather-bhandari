import 'server-only';
import type { Alerts, Alert } from '../extended-types';
import { createHash } from 'node:crypto';
type Coords = {
    latitude: number;
    longitude: number;
};
function clean(value: unknown) { return typeof value === 'string' ? value.slice(0, 16000) : ''; }
function id(text: string) { return createHash('sha256').update(text).digest('hex'); }
async function nws(path: string) {
    const response = await fetch(`https://api.weather.gov${path}`, { headers: { 'User-Agent': `CodyzaWeather/1.0 (${process.env.NWS_CONTACT || 'https://www.codyza.com/'})`, Accept: 'application/geo+json' }, cache: 'no-store', signal: AbortSignal.timeout(10000) });
    return response;
}
export async function getAlerts(coords: Coords): Promise<Alerts> {
    const point = `${coords.latitude},${coords.longitude}`;
    const key = process.env.WEATHERAPI_KEY;
    if (key) {
        const url = new URL('https://api.weatherapi.com/v1/forecast.json');
        url.search = new URLSearchParams({ key, q: point, days: '1', alerts: 'yes' }).toString();
        const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
        if (!response.ok)
            throw new Error('Alert provider unavailable');
        const data = await response.json();
        if (!Array.isArray(data?.alerts?.alert))
            throw new Error('Alert data unavailable');
        const alerts: Alert[] = data.alerts.alert.map((a: Record<string, unknown>) => ({ id: id(`${a.headline}:${a.effective}:${a.expires}`), title: clean(a.headline) || clean(a.event), severity: clean(a.severity), description: clean(a.desc), instruction: clean(a.instruction), expires: clean(a.expires) || null }));
        return { supported: true, source: 'WeatherAPI.com', alerts, note: 'Alerts reported by the provider; coverage varies by location. Consult local authorities.' };
    }
    const coverage = await nws(`/points/${point}`);
    if (coverage.status === 404)
        return { supported: false, source: 'US National Weather Service', alerts: [], note: 'Official alerts are not available for this location through the configured US provider.' };
    if (!coverage.ok)
        throw new Error('Could not check NWS coverage');
    const response = await nws(`/alerts/active?point=${point}`);
    if (!response.ok)
        throw new Error('NWS alerts unavailable');
    const data = await response.json();
    if (!Array.isArray(data.features))
        throw new Error('Invalid alert response');
    const alerts: Alert[] = data.features.map((f: {
        id?: string;
        properties?: Record<string, unknown>;
    }) => {
        const a = f.properties || {};
        return { id: id(f.id || `${a.event}:${a.sent}:${a.expires}`), title: clean(a.headline) || clean(a.event), severity: clean(a.severity), description: clean(a.description), instruction: clean(a.instruction), expires: clean(a.expires) || null };
    });
    return { supported: true, source: 'US National Weather Service', alerts, note: 'Official US alerts; always follow local emergency authorities.' };
}
