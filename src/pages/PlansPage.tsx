import { useCallback, useEffect, useState } from 'react';
import { ListChecks, Plus, Trash2 } from 'lucide-react';
import { Card, EmptyState, PageHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { addPlan, deletePlan, listPlans, planSentence, setPlanEnabled } from '@/services/planService';
import { tr } from '@/i18n';
import { cn } from '@/utils/cn';
import type { Plan } from '@/types';

const IDEAS = [
  { cond: 'I feel stressed', act: 'take ten slow breaths and drink a glass of water' },
  { cond: 'I am alone at night', act: 'call a friend or go for a short walk' },
  { cond: 'I see or smell my trigger', act: 'leave the room and start Emergency Mode' },
  { cond: 'I feel bored', act: 'start a 10-minute Focus session' },
  { cond: 'I want to give in', act: 'read my reasons and wait ten minutes' },
];

export default function PlansPage() {
  const toast = useToast();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [cond, setCond] = useState('');
  const [act, setAct] = useState('');
  const [saving, setSaving] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setPlans(await listPlans());
    } catch (err) {
      toast.error(tr('Could not load your plans'), (err as Error).message);
    }
  }, [toast]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const save = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await addPlan({ ifText: cond, thenText: act });
      setCond('');
      setAct('');
      toast.success(tr('Plan saved'), tr('It will appear in Emergency Mode.'));
      await refresh();
    } catch (err) {
      toast.error(tr('Could not save the plan'), (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (p: Plan) => {
    try {
      await setPlanEnabled(p.id as number, !p.enabled);
      await refresh();
    } catch (err) {
      toast.error(tr('Action failed'), (err as Error).message);
    }
  };

  const remove = async (id: number) => {
    if (!window.confirm(tr('Delete this plan? This cannot be undone.'))) return;
    try {
      await deletePlan(id);
      await refresh();
    } catch (err) {
      toast.error(tr('Could not delete the plan'), (err as Error).message);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader title={tr('If-Then Plans')} subtitle={tr('Decide now what you will do when a hard moment comes. A plan made in advance is easier to follow.')} />

      <Card>
        <h2 className="mb-4 font-semibold">{tr('New plan')}</h2>
        <label className="block text-sm">
          {tr('If...')}
          <input className="field mt-1 w-full" value={cond} onChange={(e) => setCond(e.target.value)} maxLength={120} placeholder={tr('e.g. I feel stressed after work')} />
        </label>
        <label className="mt-3 block text-sm">
          {tr('Then I will...')}
          <input className="field mt-1 w-full" value={act} onChange={(e) => setAct(e.target.value)} maxLength={160} placeholder={tr('e.g. take ten slow breaths and go for a walk')} />
        </label>
        <Button className="mt-4" onClick={() => void save()} disabled={!cond.trim() || !act.trim() || saving}>
          <Plus className="mr-1 h-4 w-4" />
          {tr('Save plan')}
        </Button>

        <div className="mt-5">
          <div className="mb-2 text-xs font-semibold text-muted">{tr('Ideas to start from')}</div>
          <div className="flex flex-wrap gap-2">
            {IDEAS.map((i) => (
              <button
                key={i.cond}
                className="min-h-10 rounded-full bg-surface2 px-3 py-2 text-left text-xs"
                onClick={() => {
                  setCond(tr(i.cond));
                  setAct(tr(i.act));
                }}
              >
                {tr('If {cond}', { cond: tr(i.cond) })}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {plans.length === 0 ? (
        <Card>
          <EmptyState icon={<ListChecks />} title={tr('No plans yet')} text={tr('Write one plan for your hardest moment. In Emergency Mode it appears right where you need it.')} />
        </Card>
      ) : (
        plans.map((p) => (
          <Card key={p.id} className={cn(!p.enabled && 'opacity-60')}>
            <p className="text-[15px] font-medium leading-snug">{planSentence(p)}</p>
            <div className="mt-3 flex items-center justify-between gap-3">
              <button className="min-h-10 rounded-xl bg-surface2 px-3 py-2 text-xs font-semibold" onClick={() => void toggle(p)} aria-pressed={p.enabled}>
                {p.enabled ? tr('Active') : tr('Paused')}
              </button>
              <button aria-label={tr('Delete plan')} className="flex h-10 w-10 items-center justify-center rounded-xl text-muted hover:bg-surface2 hover:text-danger" onClick={() => void remove(p.id as number)}>
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </Card>
        ))
      )}
    </div>
  );
}
