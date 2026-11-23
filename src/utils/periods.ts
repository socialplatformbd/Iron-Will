export const PERIODS = [
  { name: 'Morning', hint: '5am – 12pm', test: (h: number) => h >= 5 && h < 12 },
  { name: 'Afternoon', hint: '12pm – 5pm', test: (h: number) => h >= 12 && h < 17 },
  { name: 'Evening', hint: '5pm – 9pm', test: (h: number) => h >= 17 && h < 21 },
  { name: 'Night', hint: '9pm – 5am', test: (h: number) => h >= 21 || h < 5 },
];

const MIN_RECORDS = 3;

/**
 * The time of day with the most recorded hard moments, or null when there is too little data.
 * Descriptive only: it reports what happened, it does not predict.
 */
export function riskiestPeriod(timestamps: number[]): { index: number; count: number } | null {
  const counts = PERIODS.map((p) => timestamps.filter((t) => p.test(new Date(t).getHours())).length);
  const top = Math.max(...counts);
  if (top < MIN_RECORDS) return null;
  return { index: counts.indexOf(top), count: top };
}

/** True while the period is running, or when it starts within the next hour. */
export function isNearPeriod(index: number, now: number): boolean {
  const h = new Date(now).getHours();
  return PERIODS[index].test(h) || PERIODS[index].test((h + 1) % 24);
}
