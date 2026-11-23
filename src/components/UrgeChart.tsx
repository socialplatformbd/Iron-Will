import { tr } from '@/i18n';
import type { SurfSample } from '@/types';

/** Line chart of urge strength (1-5) over the session. */
export function UrgeChart({ samples, totalSeconds }: { samples: SurfSample[]; totalSeconds: number }) {
  const W = 300;
  const H = 130;
  const left = 22;
  const right = 8;
  const top = 10;
  const bottom = 22;
  const x = (t: number) => left + (Math.min(t, totalSeconds) / totalSeconds) * (W - left - right);
  const y = (level: number) => top + (1 - (level - 1) / 4) * (H - top - bottom);
  const pts = samples.map((s) => `${x(s.t).toFixed(1)},${y(s.level).toFixed(1)}`).join(' ');
  const mins = Math.round(totalSeconds / 60);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={tr('Urge strength over time')}>
      {[1, 2, 3, 4, 5].map((l) => (
        <g key={l}>
          <line x1={left} x2={W - right} y1={y(l)} y2={y(l)} stroke="currentColor" strokeOpacity={0.12} />
          <text x={left - 6} y={y(l) + 3.5} textAnchor="end" fontSize="9" fill="currentColor" fillOpacity={0.6}>
            {l}
          </text>
        </g>
      ))}
      <text x={left} y={H - 6} fontSize="9" fill="currentColor" fillOpacity={0.6}>
        0
      </text>
      <text x={W - right} y={H - 6} textAnchor="end" fontSize="9" fill="currentColor" fillOpacity={0.6}>
        {mins} {tr('min')}
      </text>
      {samples.length > 1 && <polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />}
      {samples.map((s, i) => (
        <circle key={i} cx={x(s.t)} cy={y(s.level)} r="3.5" fill="var(--accent)" />
      ))}
    </svg>
  );
}
