import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

interface GeocodingResult {
  id?: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
}

const FALLBACK_CITIES = [
  { name: 'Pune', region: 'Maharashtra, India', country: 'India', countryCode: 'IN', timezone: 'Asia/Kolkata', lat: 18.52, lon: 73.86 },
  { name: 'Delhi', region: 'National Capital Territory, India', country: 'India', countryCode: 'IN', timezone: 'Asia/Kolkata', lat: 28.61, lon: 77.21 },
  { name: 'Mumbai', region: 'Maharashtra, India', country: 'India', countryCode: 'IN', timezone: 'Asia/Kolkata', lat: 19.08, lon: 72.88 },
  { name: 'Bengaluru', region: 'Karnataka, India', country: 'India', countryCode: 'IN', timezone: 'Asia/Kolkata', lat: 12.97, lon: 77.59 },
  { name: 'Kolkata', region: 'West Bengal, India', country: 'India', countryCode: 'IN', timezone: 'Asia/Kolkata', lat: 22.57, lon: 88.36 },
  { name: 'Hyderabad', region: 'Telangana, India', country: 'India', countryCode: 'IN', timezone: 'Asia/Kolkata', lat: 17.39, lon: 78.49 },
  { name: 'London', region: 'England, United Kingdom', country: 'United Kingdom', countryCode: 'GB', timezone: 'Europe/London', lat: 51.51, lon: -0.13 },
  { name: 'New York', region: 'New York, United States', country: 'United States', countryCode: 'US', timezone: 'America/New_York', lat: 40.71, lon: -74.01 },
];

/**
 * GET /api/cities?q=...
 * Searches cities globally via Open-Meteo Geocoding API with resilient local fallback.
 */
export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get('q')?.trim() || '';

  if (query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      query
    )}&count=10&language=en&format=json`;

    const res = await fetch(url, {
      signal: AbortSignal.timeout(6000),
      next: { revalidate: 86400 },
    });

    if (!res.ok) {
      const matched = FALLBACK_CITIES.filter((c) =>
        c.name.toLowerCase().includes(query.toLowerCase())
      );
      return NextResponse.json({ results: matched });
    }

    const data = await res.json();
    const rawResults: GeocodingResult[] = data.results || [];

    const results = rawResults.map((r) => ({
      name: r.name,
      region: r.admin1 || r.country || '',
      country: r.country || '',
      countryCode: r.country_code || '',
      timezone: r.timezone || 'UTC',
      lat: Math.round(r.latitude * 100) / 100,
      lon: Math.round(r.longitude * 100) / 100,
    }));

    return NextResponse.json({ results });
  } catch {
    const matched = FALLBACK_CITIES.filter((c) =>
      c.name.toLowerCase().includes(query.toLowerCase())
    );
    return NextResponse.json({ results: matched });
  }
}
