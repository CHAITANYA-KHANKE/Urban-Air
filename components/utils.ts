import type { RoutineAction } from '../lib/routine';

export function category(n: number | null | undefined): {
  label: string;
  color: string;
  bg: string;
} {
  if (n == null) {
    return { label: 'Unavailable', color: '#49574e', bg: '#f1f4f1' };
  }
  if (n <= 50) {
    return { label: 'Good', color: '#1e5730', bg: '#edf6ed' };
  }
  if (n <= 100) {
    // High contrast for WCAG AA (>= 4.5:1 on #fff5df)
    return { label: 'Moderate', color: '#734603', bg: '#fff5df' };
  }
  if (n <= 150) {
    // High contrast for WCAG AA on #fff0e5
    return { label: 'Unhealthy for sensitive groups', color: '#8c3d0b', bg: '#fff0e5' };
  }
  if (n <= 200) {
    return { label: 'Unhealthy', color: '#912624', bg: '#fff0ef' };
  }
  if (n <= 300) {
    return { label: 'Very unhealthy', color: '#5c2866', bg: '#f5eaf8' };
  }
  return { label: 'Hazardous', color: '#6b1f32', bg: '#fae7ec' };
}

export function formatDate(
  d: string,
  opts: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit' },
  timezone = 'Asia/Kolkata'
): string {
  try {
    return new Date(d).toLocaleString('en-IN', { ...opts, timeZone: timezone });
  } catch {
    return new Date(d).toLocaleString('en-IN', { ...opts, timeZone: 'Asia/Kolkata' });
  }
}

export function validActions(v: unknown): v is RoutineAction[] {
  return (
    Array.isArray(v) &&
    v.length === 4 &&
    v.every(
      (a) =>
        a &&
        typeof a === 'object' &&
        ['id', 'time', 'clock', 'title', 'instruction', 'reason', 'cost', 'effort', 'caveat'].every(
          (k) => typeof (a as Record<string, unknown>)[k] === 'string'
        )
    )
  );
}
