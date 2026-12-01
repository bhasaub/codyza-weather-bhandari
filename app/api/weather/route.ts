import { NextRequest, NextResponse } from 'next/server';
import { parseCoordinates } from '../../../lib/locations';
import { getWeather } from '../../../lib/server/open-meteo';

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const coords = parseCoordinates(params.get('lat'), params.get('lon'));
  const unit = params.get('unit') ?? 'metric';
  if (!coords || (unit !== 'metric' && unit !== 'imperial')) {
    return NextResponse.json({error: 'Invalid coordinates or unit'}, {status: 400});
  }
  try { return NextResponse.json(await getWeather(coords, unit)); }
  catch { return NextResponse.json({error: 'Weather provider unavailable. Try again shortly.'}, {status: 502}); }
}
