import 'server-only';
import data from '../../data/locations.json';
import type { Place } from '../types';
const airports = data.airports as (Place & {
    codes: string[];
})[];
const countries = data.countries as (Place & {
    official: string;
    code: string;
})[];
export function indexedPlaces(query: string): Place[] {
    const text = query.toLowerCase();
    const country = countries.filter(c => c.name.toLowerCase() === text || c.official.toLowerCase() === text);
    const airport = airports.filter(a => a.codes.some(code => code.toLowerCase() === text) || (text.length >= 4 && a.name.toLowerCase().includes(text))).slice(0, 5);
    return [...country, ...airport].map(({ name, latitude, longitude, country }) => ({ name, latitude, longitude, country }));
}
