import { db, safe } from '@/database/db';
import type { Plan } from '@/types';
import { sanitizeText } from '@/utils/sanitize';
import { tr } from '@/i18n';

export async function listPlans(): Promise<Plan[]> {
  return safe(() => db.plans.orderBy('createdAt').reverse().toArray());
}

export async function addPlan(input: { ifText: string; thenText: string }): Promise<void> {
  const ifText = sanitizeText(input.ifText, 120);
  const thenText = sanitizeText(input.thenText, 160);
  if (!ifText || !thenText) throw new Error(tr('Fill in both the situation and what you will do.'));
  await safe(() => db.plans.add({ createdAt: Date.now(), ifText, thenText, enabled: true }));
}

export async function deletePlan(id: number): Promise<void> {
  await safe(() => db.plans.delete(id));
}

export async function setPlanEnabled(id: number, enabled: boolean): Promise<void> {
  await safe(() => db.plans.update(id, { enabled }));
}

/** "If X, then I will Y." in the current language. */
export function planSentence(p: Pick<Plan, 'ifText' | 'thenText'>): string {
  return tr('If {cond}, then I will {act}.', { cond: p.ifText, act: p.thenText });
}
