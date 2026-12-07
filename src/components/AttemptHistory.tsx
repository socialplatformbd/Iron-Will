import { useMemo, useState } from 'react';
import { History } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/context/AppContext';
import { useNow } from '@/hooks/useNow';
import { MS_DAY } from '@/data/constants';
import { attemptStats, buildAttemptRows, type AttemptRow } from '@/utils/attemptHistory';
import { formatDate, formatDurationLong } from '@/utils/time';
import { tr } from '@/i18n';
import { cn } from '@/utils/cn';

const PAGE = 8;
const BARS = 20;

function AttemptBars({ rows }: { rows: AttemptRow[] }) {
  const shown = rows.slice(-BARS);
  const maxDays = Math.max(1, ...shown.map((r) => r.durationMs / MS_DAY));
  const W = 300;
  const H = 110;
  const top = 14;
  const bottom = 6;
  const gap = 4;
  const bw = (W - gap * (shown.length - 1)) / shown.length;
  const showValues = shown.length <= 12;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={tr('Length of each attempt in days')}>
      {shown.map((r, i) => {
        const days = r.durationMs / MS_DAY;
        const h = Math.max(2, (days / maxDays) * (H - top - bottom));
        const x = i * (bw + gap);
        return (
          <g key={r.number}>
            <rect x={x} y={H - bottom - h} width={bw} height={h} rx={3} fill="var(--accent)" opacity={r.running ? 0.45 : 0.9} />
            {showValues && (
              <text x={x + bw / 2} y={H - bottom - h - 3} textAnchor="middle" fontSize="9" fill="currentColor" fillOpacity={0.7}>
                {Math.floor(days)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** Every attempt with its start date, end date and length, plus a few simple totals. */
export function AttemptHistory() {
  const { attempts, startedAt } = useApp();
  const now = useNow(60_000);
  const [visible, setVisible] = useState(PAGE);

  const rows = useMemo(() => buildAttemptRows(attempts, startedAt, now), [attempts, startedAt, now]);
  const stats = useMemo(() => attemptStats(rows), [rows]);
  const newestFirst = useMemo(() => rows.slice().reverse(), [rows]);

  return (
    <Card>
      <h2 className="flex items-center gap-2 font-semibold">
        <History className="h-4 w-4 text-accent" />
        {tr('Attempt history')}
      </h2>
      <p className="mt-1 text-xs text-muted">{tr('Every attempt with its start date, end date and length. Nothing is lost when you reset.')}</p>

      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted">{tr('No attempts yet. Start your timer and your first attempt will appear here.')}</p>
      ) : (
        <>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-2xl bg-surface2/60 p-3">
              <dd className="text-xl font-bold">{stats.finished}</dd>
              <dt className="text-xs text-muted">{tr('Resets')}</dt>
            </div>
            <div className="rounded-2xl bg-surface2/60 p-3">
              <dd className="text-base font-bold leading-tight">{formatDurationLong(stats.longestMs)}</dd>
              <dt className="mt-1 text-xs text-muted">{tr('Longest attempt')}</dt>
            </div>
            <div className="rounded-2xl bg-surface2/60 p-3">
              <dd className="text-base font-bold leading-tight">{stats.averageMs === null ? '—' : formatDurationLong(stats.averageMs)}</dd>
              <dt className="mt-1 text-xs text-muted">{tr('Average (finished)')}</dt>
            </div>
            <div className="rounded-2xl bg-surface2/60 p-3">
              <dd className="text-base font-bold leading-tight">{formatDurationLong(stats.totalMs)}</dd>
              <dt className="mt-1 text-xs text-muted">{tr('Total time')}</dt>
            </div>
          </dl>

          {rows.length > 1 && (
            <div className="mt-5">
              <AttemptBars rows={rows} />
              <p className="mt-1 text-[11px] text-muted">{tr('Each bar is one attempt, oldest on the left. The lighter bar is the one running now.')}</p>
            </div>
          )}

          <ul className="mt-5 space-y-3">
            {newestFirst.slice(0, visible).map((r) => (
              <li key={r.number} className={cn('rounded-2xl border border-line p-3', r.running && 'border-accent/40 bg-accent/5')}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{tr('Attempt #{n}', { n: r.number })}</span>
                  {r.running && <span className="rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-semibold text-success">{tr('Running')}</span>}
                </div>
                <p className="mt-1 text-[13px] leading-snug">
                  {formatDate(r.startedAt, true)} → {r.endedAt === null ? tr('now') : formatDate(r.endedAt, true)}
                </p>
                <p className="mt-0.5 text-sm font-bold text-accent">{formatDurationLong(r.durationMs)}</p>
                {r.trigger && (
                  <p className="mt-2 text-xs text-muted">
                    <b className="text-ink">{tr('Set off by:')}</b> {r.trigger}
                  </p>
                )}
                {r.change && (
                  <p className="mt-1 text-xs text-muted">
                    <b className="text-ink">{tr('Next time:')}</b> {r.change}
                  </p>
                )}
                {r.note && <p className="mt-1 whitespace-pre-wrap text-xs text-muted">{r.note}</p>}
              </li>
            ))}
          </ul>
          {visible < newestFirst.length && (
            <Button className="mt-3" variant="secondary" full onClick={() => setVisible((v) => v + PAGE)}>
              {tr('Show more')}
            </Button>
          )}
        </>
      )}
    </Card>
  );
}
