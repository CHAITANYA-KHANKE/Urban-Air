import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAir } from '../../../lib/air';
import { buildRoutine, RoutineAction } from '../../../lib/routine';
import {
  generateJson,
  locationSchema,
  preferencesSchema,
  rateLimit,
  readInput,
  safeQualitativeText,
} from '../../../lib/server-ai';

export const dynamic = 'force-dynamic';

const routineInputSchema = locationSchema.extend({
  preferences: preferencesSchema,
  lang: z.enum(['en', 'hi']).default('en'),
});

const routineActionSchema = z.object({
  id: z.enum(['morning', 'commute', 'home', 'reset']),
  time: z.enum(['Morning', 'Daytime', 'Evening']),
  title: z.string().min(3).max(120),
  instruction: z.string().min(10).max(800),
  reason: z.string().min(10).max(500),
  cost: z.enum(['Free', 'Low cost', 'Optional spend']),
  effort: z.enum(['Low', 'Medium']),
  caveat: z.string().min(3).max(400),
  title_hi: z.string().optional(),
  instruction_hi: z.string().optional(),
  estimatedImpact: z.string().optional(),
});

const routineOutputSchema = z.object({
  actions: z.array(routineActionSchema).length(4),
  context: z.string().optional(),
});

/**
 * POST /api/routine
 * Generates an adaptive 4-slot daily routine grounded in real-time AQI and user context.
 */
export async function POST(req: NextRequest) {
  const rateLimitResponse = rateLimit(req, 'routine', 8);
  if (rateLimitResponse) return rateLimitResponse;

  const parsed = await readInput(req, routineInputSchema, 16000);
  if (parsed.error) return parsed.error;

  const { city, lat, lon, countryCode, preferences, lang } = parsed.data;

  // 1. Fetch real-time environmental context
  let air = null;
  try {
    air = await getAir(lat, lon);
  } catch {
    // Air service offline; continue with educational fallback
  }

  const fallbackActions = buildRoutine(preferences);

  // 2. If Gemini API is not configured, return educational routine immediately
  if (!process.env.GEMINI_API_KEY?.trim()) {
    return NextResponse.json({
      mode: 'guide',
      actions: fallbackActions,
      context: 'Preference-based educational routine. Configure Gemini to enable dynamic AI tailoring.',
      dataContext: air
        ? {
            value: air.value,
            standard: air.standard,
            cpcb: air.cpcb,
            status: air.status,
          }
        : { status: 'not-used' },
      generatedAt: new Date().toISOString(),
    });
  }

  // 3. Construct AI generation prompt
  try {
    const prompt = `You are generating an adaptive 4-action daily urban smog protection plan.
Location: ${city} (${countryCode || 'IN'}).
Current Atmospheric Context: ${
      air && air.value !== null
        ? `Modelled US AQI: ${air.value}, CPCB Category: ${air.cpcb?.category || 'N/A'}, PM2.5: ${air.pollutants.pm25} ug/m3`
        : 'AQI data currently unavailable; provide resilient seasonal smog recommendations'
    }.
User Profile:
- Morning start time: ${preferences.start}
- Commute mode: ${preferences.commute}
- Budget priority: ${preferences.budget}
- Household vulnerability: ${preferences.household}
- Language: ${lang === 'hi' ? 'Hindi with English subtitles' : 'English'}

Output exact JSON matching schema:
{
  "actions": [
    {
      "id": "morning",
      "time": "Morning",
      "clock": "${preferences.start}",
      "title": "short title",
      "title_hi": "हिंदी शीर्षक",
      "instruction": "specific action instruction",
      "instruction_hi": "हिंदी निर्देश",
      "reason": "why this protects health",
      "cost": "${preferences.budget === 'Flexible' ? 'Optional spend' : 'Free'}",
      "effort": "Low",
      "caveat": "honest caveat",
      "estimatedImpact": "e.g. Cuts morning particulate exposure by 20–35%"
    },
    {
      "id": "commute",
      "time": "Daytime",
      "clock": "09:00",
      "title": "commute action",
      "title_hi": "यात्रा निर्देश",
      "instruction": "action instruction",
      "instruction_hi": "हिंदी निर्देश",
      "reason": "scientific reason",
      "cost": "Free",
      "effort": "Low",
      "caveat": "caveat",
      "estimatedImpact": "Avoids high-exhaust vehicle micro-environments"
    },
    {
      "id": "home",
      "time": "Evening",
      "clock": "18:30",
      "title": "indoor source control",
      "title_hi": "घरेलू धुआं नियंत्रण",
      "instruction": "cooking & indoor ventilation action",
      "instruction_hi": "हिंदी निर्देश",
      "reason": "scientific reason",
      "cost": "Free",
      "effort": "Low",
      "caveat": "Never block appliance ventilation",
      "estimatedImpact": "Prevents indoor PM2.5 spikes from exceeding 150 ug/m3"
    },
    {
      "id": "reset",
      "time": "Evening",
      "clock": "20:30",
      "title": "overnight reset",
      "title_hi": "रात का रीसेट",
      "instruction": "night reset action",
      "instruction_hi": "हिंदी निर्देश",
      "reason": "scientific reason",
      "cost": "${preferences.budget === 'Flexible' ? 'Optional spend' : 'Free'}",
      "effort": "Low",
      "caveat": "caveat",
      "estimatedImpact": "Reduces resting nighttime particle inhalation"
    }
  ],
  "context": "Brief summary of how this routine was customized"
}`;

    const result = await generateJson(prompt, routineOutputSchema);

    // Validate claims and budget adherence
    for (const a of result.actions) {
      if (!safeQualitativeText(a.instruction) || !safeQualitativeText(a.reason)) {
        throw new Error('Safety claims failed validation');
      }
      if (preferences.budget === 'No-cost first' && a.cost !== 'Free') {
        throw new Error('Budget constraint violated: Cost must be Free for No-cost first budget');
      }
    }

    return NextResponse.json({
      mode: 'ai',
      actions: result.actions.map((a, i) => ({
        ...a,
        clock: fallbackActions[i].clock,
      })),
      context: result.context || 'AI-generated adaptive daily plan',
      dataContext: air
        ? {
            value: air.value,
            standard: air.standard,
            cpcb: air.cpcb,
            status: air.status,
          }
        : { status: 'not-used' },
      generatedAt: new Date().toISOString(),
    });
  } catch {
    // If AI generation fails, fall back smoothly to deterministic routine
    return NextResponse.json({
      mode: 'guide',
      actions: fallbackActions,
      context:
        'AI generation is temporarily unavailable or could not be validated. Showing personalized educational routine.',
      dataContext: air
        ? {
            value: air.value,
            standard: air.standard,
            cpcb: air.cpcb,
            status: air.status,
          }
        : { status: 'not-used' },
      generatedAt: new Date().toISOString(),
    });
  }
}
