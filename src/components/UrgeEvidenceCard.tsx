import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingDown, Waves } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { db } from '@/database/db';
import { surfStats, type SurfStats } from '@/services/surfService';
import { urgeTrend, type UrgeTrend } from '@/services/insightService';
import { tr } from '@/i18n';

interface Loaded {
  trend: UrgeTrend;
  surf: SurfStats;
}

/**
 * Evidence from the person's own records that urges pass and, over time, may weaken.
 * `compact` shows only the "you have ridden out urges before" line (used in Emergency Mode).
 */
export function UrgeEvidenceCard({ compact = false }: { compact?: boolean }) {
  const [data, setData] = useState<Loaded | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([db.journal.toArray(), db.surfSessions.toArray()])
      .then(([journal, surf]) => {
        if (cancelled) return;
        const points = [
          ...journal.map((j) => ({ t: Number(j.createdAt), level: Number(j.intensity) })).filter((p) => p.level >= 1 && p.level <= 5),
          ...surf.map((s) => ({ t: s.startedAt, level: s.startLevel })),
        ];
        setData({ trend: urgeTrend(points, Date.now()), surf: surfStats(surf) });
      })
      .catch(() => {
        if (!cancelled) setData(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!data) return null;
  const { trend, surf } = data;

  if (compact) {
    return (
      <Card glow={surf.dropped > 0}>
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-accent">
            <Waves className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold">{tr('Ride the wave')}</h3>
            <p className="mt-1 text-sm text-muted">
              {surf.dropped > 0
                ? tr('You have ridden out urges before: the urge dropped in {d} of {n} surfing sessions.', { d: surf.dropped, n: surf.n })
                : tr('A ten-minute guided way to watch an urge rise and fall without acting on it.')}
            </p>
            <Link to="/surf" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-accent">
              {tr('Start urge surfing')}
            </Link>
          </div>
        </div>
      </Card>
    );
  }

  const now = trend.current.avg.toFixed(1);
  const before = trend.previous.avg.toFixed(1);
  const title =
    trend.direction === 'down'
      ? tr('Your urges are getting weaker')
      : trend.direction === 'up'
        ? tr('Urges were stronger recently')
        : trend.direction === 'flat'
          ? tr('Your urges are steady')
          : tr('Not enough records yet');
  const body =
    trend.direction === null
      ? tr('Add journal entries or ride the wave a few times. Once there are at least 3 records in each of two 30-day periods, a comparison appears here.')
      : trend.direction === 'down'
        ? tr('Average urge strength was {now}/5 over the last 30 days, down from {before}/5 in the 30 days before ({a} and {b} records).', { now, before, a: trend.current.n, b: trend.previous.n })
        : trend.direction === 'up'
          ? tr('Average urge strength was {now}/5 over the last 30 days, up from {before}/5 before. This can happen during stress or change. Your plans and Emergency Mode are here for you.', { now, before })
          : tr('Average urge strength stayed about the same: {now}/5 now and {before}/5 before.', { now, before });

  return (
    <Card glow={trend.direction === 'down'}>
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-accent">
          <TrendingDown className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">{title}</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
        </div>
      </div>
      {surf.n > 0 && (
        <p className="mt-3 rounded-2xl bg-surface2/60 px-4 py-3 text-sm leading-snug">
          {tr('Urge surfing: {n} sessions, the urge dropped in {d}, average drop {avg} points.', { n: surf.n, d: surf.dropped, avg: surf.avgDrop.toFixed(1) })}
        </p>
      )}
      <p className="mt-3 text-xs text-muted">{tr('A description of your own records, not medical advice or a prediction.')}</p>
    </Card>
  );
}
