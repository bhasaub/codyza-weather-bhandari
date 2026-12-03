import 'server-only';
import type { Radar } from '../extended-types';
export async function getRadar(): Promise<Radar> {
    const response = await fetch('https://api.rainviewer.com/public/weather-maps.json', { cache: 'no-store', signal: AbortSignal.timeout(10000) });
    if (!response.ok)
        throw new Error('Radar provider unavailable');
    const data = await response.json();
    const host = new URL(data.host);
    if (host.protocol !== 'https:' || !(host.hostname === 'rainviewer.com' || host.hostname.endsWith('.rainviewer.com')))
        throw new Error('Invalid radar host');
    if (!Array.isArray(data.radar?.past))
        throw new Error('Radar frames unavailable');
    return { frames: data.radar.past.filter((f: {
            path?: string;
            time?: number;
        }) => typeof f.path === 'string' && /^\/v2\/radar\/[\w-]+$/.test(f.path) && Number.isFinite(f.time)).map((f: {
            path: string;
            time: number;
        }) => ({ time: f.time, url: `${host.origin}${f.path}/256/{z}/{x}/{y}/2/1_1.png` })) };
}
