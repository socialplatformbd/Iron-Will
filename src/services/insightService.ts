import { MS_DAY } from '@/data/constants';

export interface UrgePoint {
  t: number;
  level: number;
}

export interface Window {
  n: number;
  avg: number;
}

export interface UrgeTrend {
  current: Window;
  previous: Window;
  /** null when either 30-day period has fewer than MIN_POINTS records. */
  direction: 'down' | 'up' | 'flat' | null;
  delta: number;
}

export const MIN_POINTS = 3;
const FLAT_BAND = 0.3;

function windowOf(points: UrgePoint[], from: number, to: number): Window {
  const inside = points.filter((p) => p.t > from && p.t <= to);
  const avg = inside.length ? inside.reduce((a, p) => a + p.level, 0) / inside.length : 0;
  return { n: inside.length, avg };
}

/**
 * Compare the average recorded urge strength of the last 30 days with the 30 days before.
 * Purely descriptive: it summarises the person's own records and predicts nothing.
 */
export function urgeTrend(points: UrgePoint[], now: number): UrgeTrend {
  const current = windowOf(points, now - 30 * MS_DAY, now);
  const previous = windowOf(points, now - 60 * MS_DAY, now - 30 * MS_DAY);
  if (current.n < MIN_POINTS || previous.n < MIN_POINTS) return { current, previous, direction: null, delta: 0 };
  const delta = current.avg - previous.avg;
  return { current, previous, delta, direction: delta <= -FLAT_BAND ? 'down' : delta >= FLAT_BAND ? 'up' : 'flat' };
}
