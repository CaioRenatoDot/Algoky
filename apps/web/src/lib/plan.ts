import type { PlanStatus, StudyPlan } from '@algoky/shared';
import { formatLocalDate, plural } from './format.ts';

export const PLAN_STATUS: Record<PlanStatus, { label: string; className: string }> = {
  'on-track': { label: 'No ritmo', className: 'bg-success-soft text-success' },
  behind: { label: 'Atrasado', className: 'bg-warning-soft text-warning' },
  done: { label: 'Concluído', className: 'bg-success-soft text-success' },
  expired: { label: 'Data passou', className: 'bg-surface-2 text-muted' },
};

/** Uma frase sobre o ritmo, para o painel e a página do plano. */
export function paceMessage(plan: StudyPlan): string {
  if (plan.status === 'done')
    return 'Você resolveu tudo o que o plano cobria. Agora é manter as revisões.';
  if (plan.status === 'expired')
    return 'A data do plano passou. Escolha uma nova data para continuar com metas diárias.';
  const weekly = Math.round(plan.recentPerDay * 7);
  if (!plan.projectedFinish)
    return 'Sem problemas resolvidos nas últimas duas semanas. A meta de hoje põe você de volta no ritmo.';
  const pace = `Nas últimas duas semanas, você resolveu ${plural(weekly, 'problema')} por semana`;
  return plan.status === 'on-track'
    ? `${pace}: nesse ritmo, termina em ${formatLocalDate(plan.projectedFinish)}, antes da data.`
    : `${pace}: nesse ritmo, terminaria em ${formatLocalDate(plan.projectedFinish)}. Cumprir a meta diária recupera o atraso.`;
}
