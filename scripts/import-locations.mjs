import { writeFile } from 'node:fs/promises';
import { parseCsv } from './parse-csv.mjs';
const sources = ['https://davidmegginson.github.io/ourairports-data/airports.csv','https://raw.githubusercontent.com/mledoze/countries/master/countries.json'];
async function download(url) {
  const response = await fetch(url,{signal:AbortSignal.timeout(60000)});
  if (!response.ok) throw new Error(`Download failed: ${response.status} ${url}`);
  return response;
}
const [csv,countryData] = await Promise.all(sources.map(download));
const rows = parseCsv(await csv.text());
const headers = rows.shift();
const col = name => {const i=headers.indexOf(name); if(i<0) throw new Error(`Missing CSV field ${name}`); return i;};
const columns = Object.fromEntries(['type','name','latitude_deg','longitude_deg','iso_country','iata_code','icao_code','gps_code','ident'].map(n=>[n,col(n)]));
const countries = (await countryData.json()).filter(c=>Array.isArray(c.latlng)&&c.latlng.length===2&&c.latlng.every(Number.isFinite)).map(c=>({name:c.name.common,official:c.name.official,country:c.name.common,code:c.cca2,latitude:c.latlng[0],longitude:c.latlng[1]}));
const countryNames = new Map(countries.map(c=>[c.code,c.name]));
const airports = rows.filter(r=>r[columns.type]!=='closed' && r[columns.name] && (r[columns.iata_code]||r[columns.icao_code]||r[columns.gps_code])).map(r=>({name:r[columns.name],latitude:Number(r[columns.latitude_deg]),longitude:Number(r[columns.longitude_deg]),country:countryNames.get(r[columns.iso_country])||r[columns.iso_country],codes:[r[columns.iata_code],r[columns.icao_code],r[columns.gps_code]].filter(Boolean)})).filter(a=>Number.isFinite(a.latitude)&&Number.isFinite(a.longitude)&&Math.abs(a.latitude)<=90&&Math.abs(a.longitude)<=180);
if(airports.length<1000||countries.length<100) throw new Error('Unexpectedly small dataset. Nothing written.');
await writeFile(new URL('../data/locations.json',import.meta.url),JSON.stringify({airports,countries}));
console.log(`Imported ${airports.length} airports and ${countries.length} countries. Commit data/locations.json to GitHub.`);
