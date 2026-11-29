import { z } from 'zod';

/**
 * Validates a numeric reading from the environmental data source.
 * Must be finite, non-negative, or null if sensor is offline.
 */
const reading = z.number().finite().nonnegative().nullable();

/**
 * Schema for atmospheric data received from Copernicus CAMS / Open-Meteo.
 */
const schema = z.object({
  current: z.object({
    time: z.string(),
    us_aqi: reading,
    pm2_5: reading,
    pm10: reading,
    nitrogen_dioxide: reading,
    ozone: reading,
  }),
  hourly: z.object({
    time: z.array(z.string()).max(1000),
    us_aqi: z.array(reading).max(1000),
  }),
});

export interface CpcbAqiResult {
  aqi: number;
  category: 'Good' | 'Satisfactory' | 'Moderate' | 'Poor' | 'Very Poor' | 'Severe';
  color: string;
  bg: string;
}

/**
 * Computes Indian National Air Quality Index (CPCB / NAQI standard)
 * based on 24-hr concentration breakpoints for PM2.5 and PM10.
 */
export function calculateCpcbAqi(pm25: number | null | undefined, pm10: number | null | undefined): CpcbAqiResult | null {
  if (pm25 == null && pm10 == null) return null;

  function calcSubIndex(c: number, breakpoints: { cl: number; ch: number; il: number; ih: number }[]): number {
    for (const bp of breakpoints) {
      if (c >= bp.cl && c <= bp.ch) {
        return Math.round(bp.il + ((bp.ih - bp.il) / (bp.ch - bp.cl)) * (c - bp.cl));
      }
    }
    return 500;
  }

  // CPCB Breakpoints for PM2.5 (ug/m3)
  const pm25Bps = [
    { cl: 0, ch: 30, il: 0, ih: 50 },
    { cl: 30.1, ch: 60, il: 51, ih: 100 },
    { cl: 60.1, ch: 90, il: 101, ih: 200 },
    { cl: 90.1, ch: 120, il: 201, ih: 300 },
    { cl: 120.1, ch: 250, il: 301, ih: 400 },
    { cl: 250.1, ch: 500, il: 401, ih: 500 },
  ];

  // CPCB Breakpoints for PM10 (ug/m3)
  const pm10Bps = [
    { cl: 0, ch: 50, il: 0, ih: 50 },
    { cl: 50.1, ch: 100, il: 51, ih: 100 },
    { cl: 100.1, ch: 250, il: 101, ih: 200 },
    { cl: 250.1, ch: 350, il: 201, ih: 300 },
    { cl: 350.1, ch: 430, il: 301, ih: 400 },
    { cl: 430.1, ch: 600, il: 401, ih: 500 },
  ];

  const sub25 = pm25 != null ? calcSubIndex(pm25, pm25Bps) : 0;
  const sub10 = pm10 != null ? calcSubIndex(pm10, pm10Bps) : 0;
  const aqi = Math.max(sub25, sub10);

  if (aqi <= 50) {
    return { aqi, category: 'Good', color: '#1e5730', bg: '#edf6ed' };
  }
  if (aqi <= 100) {
    return { aqi, category: 'Satisfactory', color: '#32612d', bg: '#eef6ea' };
  }
  if (aqi <= 200) {
    return { aqi, category: 'Moderate', color: '#734603', bg: '#fff5df' };
  }
  if (aqi <= 300) {
    return { aqi, category: 'Poor', color: '#8c3d0b', bg: '#fff0e5' };
  }
  if (aqi <= 400) {
    return { aqi, category: 'Very Poor', color: '#912624', bg: '#fff0ef' };
  }
  return { aqi, category: 'Severe', color: '#6b1f32', bg: '#fae7ec' };
}

/**
 * Normalizes and validates atmospheric sensor or model data.
 */
export function normalizeAir(raw: unknown, now = Date.now()) {
  const d = schema.parse(raw);

  const validDate = (s: string) => {
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/.test(s)) {
      throw new Error('Invalid timestamp');
    }
    const ms = new Date(s + 'Z').getTime();
    if (!Number.isFinite(ms)) {
      throw new Error('Invalid timestamp');
    }
    return ms;
  };

  const at = validDate(d.current.time);
  if (at > now + 3600000) {
    throw new Error('Future timestamp');
  }
  if (d.hourly.time.length !== d.hourly.us_aqi.length) {
    throw new Error('Malformed hourly data');
  }

  const all = d.hourly.time.map((t, i) => ({
    time: new Date(validDate(t)).toISOString(),
    value: d.hourly.us_aqi[i],
  }));

  for (let i = 1; i < all.length; i++) {
    if (all[i].time <= all[i - 1].time) {
      throw new Error('Unsorted hourly data');
    }
  }

  const hours = all.filter((p) => new Date(p.time).getTime() >= now - 3600000).slice(0, 24);

  const cpcb = calculateCpcbAqi(d.current.pm2_5, d.current.pm10);

  return {
    status:
      d.current.us_aqi === null ? 'unavailable' : now - at > 3 * 3600000 ? 'stale' : 'modelled',
    source: 'Open-Meteo · CAMS',
    standard: 'US AQI',
    observedAt: new Date(at).toISOString(),
    fetchedAt: new Date(now).toISOString(),
    value: d.current.us_aqi,
    cpcb,
    pollutants: {
      pm25: d.current.pm2_5,
      pm10: d.current.pm10,
      no2: d.current.nitrogen_dioxide,
      o3: d.current.ozone,
    },
    hours,
    attribution:
      'Copernicus Atmosphere Monitoring Service (CAMS), distributed by Open-Meteo. Model-based regional estimate, not a local sensor measurement.',
  };
}

/**
 * Fetches real-time atmospheric data for a latitude and longitude.
 */
export async function getAir(lat: number, lon: number) {
  const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone&hourly=us_aqi&forecast_days=2&timezone=GMT`;
  const r = await fetch(url, {
    signal: AbortSignal.timeout(12000),
    next: { revalidate: 600 },
  });
  if (!r.ok) {
    throw new Error('Provider unavailable');
  }
  return normalizeAir(await r.json());
}
