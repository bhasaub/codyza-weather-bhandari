export function validHistoryDate(date: string, today = new Date().toISOString().slice(0, 10)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < '1940-01-01' || date >= today)
        return false;
    const parsed = new Date(`${date}T00:00:00Z`);
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}
export function chartPoints(values: (number | null)[], width: number, height: number) {
    const valid = values.filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    if (!valid.length)
        return [];
    const min = Math.min(...valid), max = Math.max(...valid);
    const range = max - min || 1;
    const segments: string[][] = [];
    let segment: string[] = [];
    values.forEach((v, i) => {
        if (v == null || !Number.isFinite(v)) {
            if (segment.length)
                segments.push(segment);
            segment = [];
        }
        else {
            const x = i * width / Math.max(1, values.length - 1);
            const y = max === min ? height / 2 : height - (v - min) / range * height;
            segment.push(`${x.toFixed(2)},${y.toFixed(2)}`);
        }
    });
    if (segment.length)
        segments.push(segment);
    return segments.map(s => s.join(' '));
}
export function weatherTheme(code: number | null | undefined, day: number | null | undefined) {
    if (code == null)
        return 'neutral';
    if (code >= 95)
        return 'storm';
    if ((code >= 71 && code <= 77) || code === 85 || code === 86)
        return 'snow';
    if (code >= 51 && code <= 82)
        return 'rain';
    if (day === 0)
        return 'night';
    if (code >= 2)
        return 'cloud';
    return 'clear';
}
export function placeKey(place: {
    latitude: number;
    longitude: number;
}) {
    return `${place.latitude.toFixed(4)},${place.longitude.toFixed(4)}`;
}
