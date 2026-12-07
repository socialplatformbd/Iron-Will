import type { Attempt } from '@/types';

export interface AttemptRow {
  /** 1 = the oldest attempt. */
  number: number;
  startedAt: number;
  /** null while the attempt is still running. */
  endedAt: number | null;
  durationMs: number;
  running: boolean;
  note?: string;
  trigger?: string;
  change?: string;
}

export interface AttemptStats {
  /** Attempts that ended with a reset. */
  finished: number;
  longestMs: number;
  /** Average length of finished attempts, or null when there are none. */
  averageMs: number | null;
  totalMs: number;
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** The stored duration if it makes sense, otherwise the gap between start and end. */
function safeDuration(a: Attempt): number {
  if (isNum(a.durationMs) && a.durationMs >= 0) return a.durationMs;
  return Math.max(0, (isNum(a.endedAt) ? a.endedAt : 0) - (isNum(a.startedAt) ? a.startedAt : 0));
}

/**
 * Every attempt in order, oldest first, numbered from 1. The running attempt (if any) is the last row.
 * Attempts with unusable dates are skipped instead of breaking the screen.
 */
export function buildAttemptRows(attempts: Attempt[], currentStartedAt: number | null, now: number): AttemptRow[] {
  const finished = attempts
    .filter((a) => isNum(a.startedAt) && isNum(a.endedAt))
    .slice()
    .sort((a, b) => a.startedAt - b.startedAt || a.endedAt - b.endedAt);
  const rows: AttemptRow[] = finished.map((a, i) => ({
    number: i + 1,
    startedAt: a.startedAt,
    endedAt: a.endedAt,
    durationMs: safeDuration(a),
    running: false,
    note: a.note || undefined,
    trigger: a.trigger || undefined,
    change: a.change || undefined,
  }));
  if (isNum(currentStartedAt)) {
    rows.push({ number: rows.length + 1, startedAt: currentStartedAt, endedAt: null, durationMs: Math.max(0, now - currentStartedAt), running: true });
  }
  return rows;
}

export function attemptStats(rows: AttemptRow[]): AttemptStats {
  const done = rows.filter((r) => !r.running);
  return {
    finished: done.length,
    longestMs: rows.reduce((m, r) => Math.max(m, r.durationMs), 0),
    averageMs: done.length ? done.reduce((a, r) => a + r.durationMs, 0) / done.length : null,
    totalMs: rows.reduce((a, r) => a + r.durationMs, 0),
  };
}
