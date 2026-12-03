import { parseCoordinates } from '../locations';
import { RequestError } from './gateway';
import type { Unit } from '../types';
export function weatherParams(params: URLSearchParams) {
    const coords = parseCoordinates(params.get('lat'), params.get('lon'));
    const unit = params.get('unit') ?? 'metric';
    if (!coords || (unit !== 'metric' && unit !== 'imperial'))
        throw new RequestError(400, 'Invalid coordinates or units.');
    const rounded = { latitude: Number(coords.latitude.toFixed(3)), longitude: Number(coords.longitude.toFixed(3)) };
    return { coords: rounded, unit: unit as Unit, key: `${rounded.latitude},${rounded.longitude}:${unit}` };
}
