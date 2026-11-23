import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Waves } from 'lucide-react';
import { Card, PageHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { BackLink } from '@/components/ui/BackLink';
import { useToast } from '@/components/ui/Toast';
import { UrgeChart } from '@/components/UrgeChart';
import { WaveVisual } from '@/components/WaveVisual';
import { addSurfSession, buildSurfSession, CHECKIN_SECONDS, listSurfSessions, SURF_SECONDS, surfStats, type SurfStats } from '@/services/surfService';
import { formatDurationLong } from '@/utils/time';
import { tr } from '@/i18n';
import { cn } from '@/utils/cn';
import type { SurfSample, SurfSession } from '@/types';

type Phase = 'intro' | 'running' | 'ending' | 'done';

const GUIDANCE = [
  'Notice where you feel the urge in your body.',
  'Watch it like a wave: it rises, peaks and falls.',
  'You do not have to fight it or follow it.',
  'Breathe slowly. Let the wave move through you.',
  'Even a strong urge passes with time.',
  'Stay curious: what does it feel like right now?',
];

function elapsedFromDeadline(deadline: number): number {
  const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  return Math.min(SURF_SECONDS, SURF_SECONDS - remaining);
}

function vibrate(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* vibration is optional */
  }
}

function RatingRow({ onPick, highlight, selected }: { onPick: (n: number) => void; highlight?: boolean; selected?: number | null }) {
  return (
    <div>
      <div className="grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            onClick={() => onPick(n)}
            aria-label={`${n}/5`}
            className={cn('min-h-14 rounded-2xl bg-surface2 text-xl font-bold transition active:scale-95', highlight && 'ring-2 ring-accent/60', selected === n && 'bg-accent/20 text-accent')}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-muted">
        <span>{tr('Very weak')}</span>
        <span>{tr('Very strong')}</span>
      </div>
    </div>
  );
}

export default function SurfPage() {
  const toast = useToast();
  const [phase, setPhase] = useState<Phase>('intro');
  const [samples, setSamples] = useState<SurfSample[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<SurfSession | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [stats, setStats] = useState<SurfStats | null>(null);
  const startRef = useRef(0);
  const deadlineRef = useRef(0);

  const loadStats = useCallback(() => {
    listSurfSessions()
      .then((s) => setStats(surfStats(s)))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // Deadline-based clock: stays correct when the screen sleeps or the tab is throttled.
  useEffect(() => {
    if (phase !== 'running') return;
    const update = () => {
      const next = elapsedFromDeadline(deadlineRef.current);
      setElapsed(next);
      if (next >= SURF_SECONDS) {
        setPhase('ending');
        vibrate([200, 100, 200]);
      }
    };
    update();
    const id = window.setInterval(update, 250);
    const onVisible = () => {
      if (document.visibilityState === 'visible') update();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [phase]);

  const lastT = samples.length ? samples[samples.length - 1].t : 0;
  const due = phase === 'running' && elapsed - lastT >= CHECKIN_SECONDS;

  useEffect(() => {
    if (due) vibrate(120);
  }, [due]);

  const start = (level: number) => {
    startRef.current = Date.now();
    deadlineRef.current = startRef.current + SURF_SECONDS * 1000;
    setSamples([{ t: 0, level }]);
    setElapsed(0);
    setResult(null);
    setSaveFailed(false);
    setPhase('running');
  };

  const rate = (level: number) => {
    const t = elapsedFromDeadline(deadlineRef.current);
    setSamples((s) => [...s, { t, level }]);
  };

  const finishNow = () => {
    setElapsed(elapsedFromDeadline(deadlineRef.current));
    setPhase('ending');
  };

  const complete = async (finalLevel: number | null) => {
    const all = finalLevel === null ? samples : [...samples, { t: elapsed, level: finalLevel }];
    const session = buildSurfSession(all, startRef.current, Date.now(), elapsed);
    if (!session) return;
    setResult(session);
    setPhase('done');
    try {
      await addSurfSession(session);
      loadStats();
    } catch (err) {
      setSaveFailed(true);
      toast.error(tr('Could not save this session'), (err as Error).message);
    }
  };

  const remaining = Math.max(0, SURF_SECONDS - elapsed);
  const currentLevel = samples.length ? samples[samples.length - 1].level : null;

  return (
    <div className="space-y-5">
      <BackLink />
      <PageHeader title={tr('Urge Surfing')} subtitle={tr('Watch the urge rise and fall instead of fighting it or acting on it.')} />

      {phase === 'intro' && (
        <>
          <Card glow>
            <WaveVisual />
            <h2 className="mt-4 text-lg font-bold">{tr('An urge is like a wave')}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {tr('It rises, reaches a peak and falls. For the next ten minutes you will simply watch it, and rate how strong it feels every couple of minutes. You never have to act on it.')}
            </p>
            <h3 className="mb-3 mt-5 text-sm font-semibold">{tr('How strong is the urge right now? Tap a number to begin.')}</h3>
            <RatingRow onPick={start} />
          </Card>
          {stats && stats.n > 0 && (
            <p className="px-1 text-sm text-muted">{tr('So far: {n} sessions, the urge dropped in {d} of them.', { n: stats.n, d: stats.dropped })}</p>
          )}
        </>
      )}

      {phase === 'running' && (
        <Card glow>
          <WaveVisual />
          <div className="mt-4 text-center">
            <div className="text-4xl font-black tabular-nums">
              {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}
            </div>
            <p className="mx-auto mt-3 min-h-12 max-w-xs text-[15px] font-medium leading-snug" aria-live="polite">
              {tr(GUIDANCE[Math.floor(elapsed / 45) % GUIDANCE.length])}
            </p>
          </div>
          <div className="mt-3">
            <UrgeChart samples={samples} totalSeconds={SURF_SECONDS} />
          </div>
          <h3 className={cn('mb-3 mt-4 text-sm font-semibold', due && 'text-accent')}>{due ? tr('Time to check in: how strong is the urge now?') : tr('How strong is the urge now?')}</h3>
          <RatingRow onPick={rate} highlight={due} selected={currentLevel} />
          <Button className="mt-5" variant="secondary" full onClick={finishNow}>
            {tr('Finish now')}
          </Button>
        </Card>
      )}

      {phase === 'ending' && (
        <Card glow>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/15 text-accent">
            <Waves className="h-7 w-7" />
          </div>
          <h2 className="mt-3 text-center text-lg font-bold">{tr('One last check')}</h2>
          <p className="mb-4 mt-2 text-center text-sm text-muted">{tr('How strong is the urge now?')}</p>
          <RatingRow onPick={(n) => void complete(n)} />
          <Button className="mt-4" variant="ghost" full onClick={() => void complete(null)}>
            {tr('Skip')}
          </Button>
        </Card>
      )}

      {phase === 'done' && result && (
        <>
          <Card glow>
            <h2 className="text-lg font-bold">
              {result.endLevel < result.startLevel ? tr('The wave passed') : result.endLevel === result.startLevel ? tr('You stayed with it') : tr('This one is still strong')}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {result.endLevel < result.startLevel
                ? tr('Your urge went from {a} to {b} in {m}. You rode it out without acting.', { a: result.startLevel, b: result.endLevel, m: formatDurationLong(result.durationSeconds * 1000) })
                : result.endLevel === result.startLevel
                  ? tr('The urge is still at {b} after {m}. That happens sometimes. You still watched it without acting, and that is the skill. You can ride another wave or use your plans.', { b: result.endLevel, m: formatDurationLong(result.durationSeconds * 1000) })
                  : tr('It went from {a} to {b} after {m}. Waves can take longer, especially in stressful moments. Try one of your plans, reach out to someone you trust, or ride another wave.', { a: result.startLevel, b: result.endLevel, m: formatDurationLong(result.durationSeconds * 1000) })}
            </p>
            <div className="mt-4">
              <UrgeChart samples={result.samples} totalSeconds={Math.max(60, Math.min(SURF_SECONDS, Math.max(result.durationSeconds, result.samples[result.samples.length - 1].t)))} />
            </div>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
              <div className="rounded-2xl bg-surface2/60 p-2">
                <dd className="text-lg font-bold">{result.startLevel}</dd>
                <dt className="text-[11px] text-muted">{tr('Start')}</dt>
              </div>
              <div className="rounded-2xl bg-surface2/60 p-2">
                <dd className="text-lg font-bold">{result.peakLevel}</dd>
                <dt className="text-[11px] text-muted">{tr('Peak')}</dt>
              </div>
              <div className="rounded-2xl bg-surface2/60 p-2">
                <dd className="text-lg font-bold">{result.endLevel}</dd>
                <dt className="text-[11px] text-muted">{tr('End')}</dt>
              </div>
            </dl>
            {saveFailed && <p className="mt-3 text-xs text-danger">{tr('This session could not be saved on this device.')}</p>}
          </Card>
          <Button full icon={<RotateCcw className="h-4 w-4" />} onClick={() => setPhase('intro')}>
            {tr('Ride another wave')}
          </Button>
        </>
      )}

      <p className="px-1 text-xs leading-relaxed text-muted">
        {tr('If you feel unsafe or in crisis, contact your local emergency number or someone you trust right now. Iron Will is a self-help tool, not medical care.')}
      </p>
    </div>
  );
}
