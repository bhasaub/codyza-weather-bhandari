import type { NextRequest } from 'next/server';
import { weatherEndpoint } from '../../../lib/server/gateway';
import { getRadar } from '../../../lib/server/radar';
export const dynamic = 'force-dynamic';
export function GET(request: NextRequest) { return weatherEndpoint(request, 'radar', () => ({ key: 'latest', ttl: 300, load: getRadar })); }
