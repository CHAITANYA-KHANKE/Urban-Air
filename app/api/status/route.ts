import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * GET /api/status
 * Returns API configuration status without exposing private keys.
 */
export async function GET() {
  const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY?.trim());
  const configuredModel = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';

  return NextResponse.json(
    {
      aiConfigured: hasGeminiKey,
      aiModel: hasGeminiKey ? configuredModel : 'educational-fallback',
      airProvider: 'Open-Meteo / Copernicus CAMS',
      airKeyRequired: false,
      defaultLocation: 'Pune, India',
      autoLocation: false,
      standardsSupported: ['US AQI', 'Indian CPCB NAQI'],
    },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    }
  );
}
