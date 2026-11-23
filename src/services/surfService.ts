import { db, safe } from '@/database/db';
import type { SurfSample, SurfSession } from '@/types';

export const SURF_SECONDS = 600;
/** How often the person is asked to rate the urge again. */
export const CHECKIN_SECONDS = 120;

const clampLevel = (n: number) => Math.min(5, Math.max(1, Math.round(n)));

/** Build the record to save from the rated samples. Returns null when nothing was rated. */
export function buildSurfSession(samples: SurfSample[], startedAt: number, endedAt: number, elapsedSeconds: number): SurfSession | null {
  const clean = samples
    .filter((s) => Number.isFinite(s.t) && Number.isFinite(s.level))
    .map((s) => ({ t: Math.max(0, Math.round(s.t)), level: clampLevel(s.level) }))
    .sort((a, b) => a.t - b.t);
  if (clean.length === 0) return null;
  const levels = clean.map((s) => s.level);
  const duration = Math.min(SURF_SECONDS, Math.max(0, Math.round(elapsedSeconds)));
  return {
    startedAt,
    endedAt,
    durationSeconds: duration,
    samples: clean,
    startLevel: levels[0],
    endLevel: levels[levels.length - 1],
    peakLevel: Math.max(...levels),
    completed: duration >= SURF_SECONDS,
  };
}

export async function addSurfSession(session: SurfSession): Promise<void> {
  await safe(() => db.surfSessions.add(session));
}

export async function listSurfSessions(): Promise<SurfSession[]> {
  return safe(() => db.surfSessions.orderBy('startedAt').reverse().toArray());
}

export interface SurfStats {
  n: number;
  /** Sessions where the final rating was lower than the first. */
  dropped: number;
  /** Average drop, in rating points, over the sessions that dropped. */
  avgDrop: number;
}

export function surfStats(sessions: Pick<SurfSession, 'startLevel' | 'endLevel'>[]): SurfStats {
  const drops = sessions.filter((s) => s.endLevel < s.startLevel).map((s) => s.startLevel - s.endLevel);
  return {
    n: sessions.length,
    dropped: drops.length,
    avgDrop: drops.length ? drops.reduce((a, b) => a + b, 0) / drops.length : 0,
  };
}
