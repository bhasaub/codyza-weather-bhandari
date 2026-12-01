import { NextRequest, NextResponse } from 'next/server';
import { parseCoordinates } from '../../../lib/locations';
import { getAirQuality } from '../../../lib/server/open-meteo';

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const coords = parseCoordinates(params.get('lat'), params.get('lon'));
  if (!coords) return NextResponse.json({error: 'Invalid coordinates'}, {status: 400});
  try { return NextResponse.json(await getAirQuality(coords)); }
  catch { return NextResponse.json({error: 'Air quality data unavailable'}, {status: 502}); }
}
