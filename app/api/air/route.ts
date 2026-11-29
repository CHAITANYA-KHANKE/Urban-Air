import { NextRequest, NextResponse } from 'next/server';
import { getAir } from '../../../lib/air';

export const dynamic = 'force-dynamic';

/**
 * GET /api/air?lat=...&lon=...
 * Retrieves validated atmospheric CAMS data and Indian CPCB NAQI calculation.
 */
export async function GET(req: NextRequest) {
  const latParam = req.nextUrl.searchParams.get('lat');
  const lonParam = req.nextUrl.searchParams.get('lon');

  if (!latParam || !lonParam) {
    return NextResponse.json(
      { error: 'Valid latitude and longitude coordinates required.' },
      { status: 400 }
    );
  }

  const lat = Number(latParam);
  const lon = Number(lonParam);

  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return NextResponse.json(
      { error: 'Coordinates out of geographical range.' },
      { status: 400 }
    );
  }

  try {
    const airData = await getAir(lat, lon);
    return NextResponse.json(airData, {
      headers: {
        'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=120',
      },
    });
  } catch {
    return NextResponse.json(
      {
        status: 'unavailable',
        error:
          'Air-quality data is temporarily unavailable. Please retry. No synthetic replacement readings are displayed.',
      },
      { status: 503 }
    );
  }
}
