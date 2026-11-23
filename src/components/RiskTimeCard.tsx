import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, ListChecks } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { db } from '@/database/db';
import { useNow } from '@/hooks/useNow';
import { listPlans, planSentence } from '@/services/planService';
import { MS_DAY } from '@/data/constants';
import { isNearPeriod, PERIODS, riskiestPeriod } from '@/utils/periods';
import { tr } from '@/i18n';
import type { Plan } from '@/types';

/**
 * Shown only when your own records say hard moments cluster around this time of day.
 * It describes past patterns; it does not predict anything.
 */
export function RiskTimeCard() {
  const now = useNow(60_000);
  const [stamps, setStamps] = useState<number[] | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);

  useEffect(() => {
    let cancelled = false;
    const cutoff = Date.now() - 30 * MS_DAY;
    Promise.all([db.journal.where('createdAt').above(cutoff).toArray(), db.cravings.where('createdAt').above(cutoff).toArray(), listPlans()])
      .then(([j, c, p]) => {
        if (cancelled) return;
        setStamps([...j.map((x) => Number(x.createdAt)), ...c.map((x) => Number(x.createdAt))]);
        setPlans(p.filter((x) => x.enabled));
      })
      .catch(() => {
        if (!cancelled) setStamps([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!stamps) return null;
  const top = riskiestPeriod(stamps);
  if (!top || !isNearPeriod(top.index, now)) return null;
  const period = PERIODS[top.index];

  return (
    <Card glow>
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-accent">
          <Clock className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">{tr('A plan for the {period}', { period: tr(period.name).toLowerCase() })}</h2>
          <p className="mt-1 text-sm text-muted">
            {tr('In the last 30 days, hard moments were recorded most often in the {period} ({hint}). Decide now what you will do.', { period: tr(period.name).toLowerCase(), hint: tr(period.hint) })}
          </p>
        </div>
      </div>
      {plans.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {plans.slice(0, 2).map((p) => (
            <li key={p.id} className="rounded-2xl bg-surface2/60 px-4 py-3 text-sm leading-snug">
              {planSentence(p)}
            </li>
          ))}
        </ul>
      ) : (
        <Link to="/plans" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent">
          <ListChecks className="h-4 w-4" /> {tr('Make an If-Then plan')}
        </Link>
      )}
    </Card>
  );
}
