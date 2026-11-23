/** Two slowly moving waves. Motion stops automatically for people who prefer reduced motion. */
export function WaveVisual() {
  const d = 'M0,34 Q50,4 100,34 T200,34 T300,34 T400,34 T500,34 T600,34 V80 H0 Z';
  return (
    <svg viewBox="0 0 400 80" preserveAspectRatio="none" className="h-24 w-full overflow-hidden rounded-2xl bg-accent/5" aria-hidden="true">
      <g className="wave-slow" opacity="0.35" fill="var(--accent)">
        <path d={d} />
      </g>
      <g className="wave-fast" transform="translate(0 8)" fill="var(--accent)" opacity="0.6">
        <path d={d} />
      </g>
    </svg>
  );
}
