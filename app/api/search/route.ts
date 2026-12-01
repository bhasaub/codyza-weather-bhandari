import { NextRequest, NextResponse } from 'next/server';
import { validSearch } from '../../../lib/locations';
import { searchPlaces } from '../../../lib/server/open-meteo';

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('q')?.trim() ?? '';
  if (!validSearch(query)) return NextResponse.json({error: 'Enter 2–100 characters'}, {status: 400});
  try { return NextResponse.json(await searchPlaces(query)); }
  catch { return NextResponse.json({error: 'Location service unavailable'}, {status: 502}); }
}
