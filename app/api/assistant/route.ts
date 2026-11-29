import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAir } from '../../../lib/air';
import { generalGuide } from '../../../lib/guide';
import { aqiCategory } from '../../../lib/routine';
import {
  generateJson,
  locationSchema,
  rateLimit,
  readInput,
  safeQualitativeText,
} from '../../../lib/server-ai';

export const dynamic = 'force-dynamic';

const assistantInputSchema = locationSchema.extend({
  message: z.string().trim().min(1).max(1500),
  commute: z.string().max(50).optional(),
  budget: z.string().max(50).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().max(6000),
      })
    )
    .max(6)
    .default([]),
});

/**
 * POST /api/assistant
 * Localized AI smog defense assistant with zero-crash fallbacks and medical interceptors.
 */
export async function POST(req: NextRequest) {
  const rateLimitResponse = rateLimit(req, 'assistant', 15);
  if (rateLimitResponse) return rateLimitResponse;

  const parsed = await readInput(req, assistantInputSchema, 42000);
  if (parsed.error) return parsed.error;

  const d = parsed.data;

  // 1. Immediate Medical & Clinical Emergency Guardrails (Intercept BEFORE any remote AI call)
  if (
    /chest pain|can't breathe|cannot breathe|severe.*breath|blue lips|unconscious|medicin|diagnos|inhaler|asthma|cough|treat/i.test(
      d.message
    )
  ) {
    return NextResponse.json({
      mode: 'guide',
      answer: generalGuide(d.message.toLowerCase()),
      context: 'Safety guidance · Not a medical assessment.',
    });
  }

  // 2. If Gemini API key is missing, return validated educational answer instantly
  if (!process.env.GEMINI_API_KEY?.trim()) {
    return NextResponse.json({
      mode: 'guide',
      answer: generalGuide(d.message.toLowerCase()),
      context: 'General educational guidance · Live generative AI is not configured.',
    });
  }

  // 3. Ground in real-time air quality data
  try {
    let air = null;
    try {
      air = await getAir(d.lat, d.lon);
    } catch {
      // Air provider temporarily unavailable
    }

    const hasCurrent = air?.status === 'modelled';
    const airContext = hasCurrent
      ? {
          status: 'modelled',
          us_aqi: air.value,
          us_category: aqiCategory(air.value),
          cpcb_category: air.cpcb?.category || 'Not computed',
          source: air.source,
          observedAt: air.observedAt,
        }
      : {
          status: air?.status || 'unavailable',
          category: 'Do not infer current conditions',
        };

    const prompt = `Answer the user's air-quality question concisely in 150 to 250 words.
Location: ${d.city} (${d.countryCode || 'IN'}).
Live verified air context: ${JSON.stringify(airContext)}.
User context: commute=${d.commute || 'Not specified'}, budget=${d.budget || 'Not specified'}.
Conversation history (for context): ${JSON.stringify(d.history)}.
Current Question: "${d.message}"

Return pure JSON: {"answer": "your plain text response"}
Rules:
- Give practical, science-backed guidance.
- Emphasize indoor source control (reducing incense, candles, kitchen fumes).
- Explain WHY actions help.
- Do not invent fake sensor numbers.`;

    const result = await generateJson(prompt, z.object({ answer: z.string().min(1).max(6000) }));

    if (!safeQualitativeText(result.answer)) {
      throw new Error('Response contained unsupported claims');
    }

    return NextResponse.json({
      mode: 'ai',
      answer: result.answer,
      context: `AI-generated guidance · Grounded in ${
        hasCurrent ? `${air.source} atmospheric data (${air.cpcb?.category || 'CPCB'} category)` : 'educational guidelines'
      } · Verify official advisories.`,
    });
  } catch {
    return NextResponse.json({
      mode: 'guide',
      answer: generalGuide(d.message.toLowerCase()),
      context:
        'AI is temporarily unavailable or response validation failed. Showing general educational guidance instead.',
    });
  }
}
