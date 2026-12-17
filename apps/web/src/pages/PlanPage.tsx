import {
  PROBLEMS,
  PROBLEMS_BY_SLUG,
  addDays,
  studyPlan,
  type PlanScope,
  type StudyPlan,
  type User,
} from '@algoky/shared';
import { CalendarClock, CheckCircle2, Code2 } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { Page, PageHeader } from '../components/AppShell.tsx';
import { Badge, DifficultyBadge } from '../components/ui/Badge.tsx';
import { Button } from '../components/ui/Button.tsx';
import { Card, CardHeader } from '../components/ui/Card.tsx';
import { ErrorState, PageLoader } from '../components/ui/Feedback.tsx';
import { Field, Input } from '../components/ui/Field.tsx';
import { ProgressBar } from '../components/ui/Progress.tsx';
import { Segmented } from '../components/ui/Segmented.tsx';
import { errorMessage } from '../lib/api.ts';
import { formatLocalDate, patternName, plural } from '../lib/format.ts';
import { PLAN_STATUS, paceMessage } from '../lib/plan.ts';
import { useDashboard, useMe, useUpdateSettings } from '../lib/queries.ts';
import { useStatuses } from '../lib/useStatuses.ts';

const ESSENTIAL_COUNT = PROBLEMS.filter((p) => p.essential).length;
const DAYS = ['1', '2', '3', '4', '5', '6', '7'] as const;

function PlanForm({ me, today, onDone }: { me: User; today: string; onDone?: () => void }) {
  const update = useUpdateSettings();
  const { statuses } = useStatuses();
  const [date, setDate] = useState(me.planDate ?? addDays(today, 56));
  const [scope, setScope] = useState<PlanScope>(me.planScope);
  const [days, setDays] = useState(String(me.planDaysPerWeek));
  const valid = date > today;

  // Prévia da meta, com o progresso atual.
  const preview = useMemo(
    () =>
      valid
        ? studyPlan({
            settings: { targetDate: date, scope, daysPerWeek: Number(days) },
            today,
            statuses,
            solvedToday: 0,
            solvedRecently: 0,
          })
        : null,
    [valid, date, scope, days, today, statuses],
  );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    update.mutate(
      { planDate: date, planScope: scope, planDaysPerWeek: Number(days) },
      {
        onSuccess: () => {
          toast.success(me.planDate ? 'Plano atualizado' : 'Plano criado');
          onDone?.();
        },
        onError: (err) => toast.error(errorMessage(err)),
      },
    );
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <Field
        label="Data da entrevista"
        htmlFor="plan-date"
        error={valid ? null : 'Escolha uma data a partir de amanhã.'}
      >
        <Input
          id="plan-date"
          type="date"
          min={addDays(today, 1)}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          aria-invalid={!valid}
          className="max-w-52"
          required
        />
      </Field>
      <Field label="O que cobrir">
        <Segmented
          label="O que cobrir"
          value={scope}
          onChange={setScope}
          options={[
            { value: 'essential', label: `Essenciais (${ESSENTIAL_COUNT})` },
            { value: 'all', label: `Todos (${PROBLEMS.length})` },
          ]}
        />
      </Field>
      <Field label="Dias de estudo por semana">
        <Segmented
          label="Dias de estudo por semana"
          value={days}
          onChange={setDays}
          options={DAYS.map((d) => ({ value: d, label: d }))}
        />
      </Field>
      {preview && (
        <p className="rounded-xl bg-surface-2 px-4 py-3 text-sm text-muted" aria-live="polite">
          {preview.total === preview.solved ? (
            'Você já resolveu tudo isso. Escolha "Todos" para ir além.'
          ) : (
            <>
              Faltam <span className="font-medium text-text">{preview.total - preview.solved}</span>{' '}
              problemas em {plural(preview.studyDaysLeft, 'dia', 'dias')} de estudo: cerca de{' '}
              <span className="font-medium text-text">
                {plural(preview.todayTarget, 'problema')} por dia
              </span>
              .
            </>
          )}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={!valid} loading={update.isPending}>
          {me.planDate ? 'Salvar plano' : 'Criar plano'}
        </Button>
        {onDone && (
          <Button type="button" variant="ghost" onClick={onDone}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
}

function TodayList({ plan }: { plan: StudyPlan }) {
  if (plan.status === 'done' || plan.status === 'expired') return null;
  return (
    <Card>
      <CardHeader
        title="Hoje"
        subtitle={
          plan.todayProblems.length === 0
            ? `Meta de hoje cumprida: ${plural(plan.solvedToday, 'problema')}.`
            : `${plan.solvedToday} de ${plural(plan.todayTarget, 'problema')} da meta de hoje.`
        }
      />
      <div className="px-5 pb-5 pt-3">
        <ProgressBar
          value={plan.solvedToday}
          max={plan.todayTarget || 1}
          label="Meta de hoje"
          barClassName={plan.todayProblems.length === 0 ? 'bg-success' : 'bg-accent'}
        />
        {plan.todayProblems.length > 0 ? (
          <ul className="mt-4 divide-y divide-border rounded-xl border border-border">
            {plan.todayProblems.map((slug) => {
              const problem = PROBLEMS_BY_SLUG.get(slug)!;
              return (
                <li key={slug}>
                  <Link
                    to={`/app/problemas/${slug}`}
                    className="group flex items-center gap-3 px-4 py-3 hover:bg-surface-2"
                  >
                    <Code2 className="h-4 w-4 shrink-0 text-subtle" aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium group-hover:text-accent">
                        {problem.id}. {problem.title}
                      </span>
                      <span className="block text-xs text-muted">
                        {patternName(problem.pattern)}
                      </span>
                    </span>
                    <DifficultyBadge difficulty={problem.difficulty} />
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-4 flex items-center gap-2 text-sm text-success">
            <CheckCircle2 className="h-4 w-4" /> Se sobrar tempo, adiantar hoje baixa a meta dos
            próximos dias.
          </p>
        )}
      </div>
    </Card>
  );
}

function Weeks({ plan }: { plan: StudyPlan }) {
  if (plan.weeks.length === 0) return null;
  return (
    <Card>
      <CardHeader title="Semana a semana" subtitle="O que falta, na ordem da trilha." />
      <ol className="space-y-4 px-5 pb-5 pt-4">
        {plan.weeks.map((week, i) => {
          const count = week.patterns.reduce((s, p) => s + p.count, 0);
          return (
            <li key={week.start} className="flex gap-4">
              <div className="w-24 shrink-0 text-sm">
                <p className="font-medium">{i === 0 ? 'Esta semana' : `Semana ${i + 1}`}</p>
                <p className="text-xs text-muted">{formatLocalDate(week.start)}</p>
              </div>
              <div className="min-w-0 flex-1">
                {count === 0 ? (
                  <p className="text-sm text-muted">Revisões e folga.</p>
                ) : (
                  <ul className="flex flex-wrap gap-1.5">
                    {week.patterns.map((p) => (
                      <li key={p.pattern}>
                        <Link
                          to={`/app/trilha/${p.pattern}`}
                          className="inline-flex rounded-md border border-border bg-surface px-2 py-1 text-xs hover:border-border-strong"
                        >
                          {patternName(p.pattern)}
                          <span className="ml-1.5 text-muted tabular-nums">{p.count}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

export default function PlanPage() {
  const { data: me } = useMe();
  const { data: d, error, refetch } = useDashboard();
  const update = useUpdateSettings();
  const [editing, setEditing] = useState(false);

  if (error) return <ErrorState error={error} onRetry={() => void refetch()} />;
  if (!me || !d) return <PageLoader />;
  const plan = d.plan;

  const remove = () =>
    update.mutate(
      { planDate: null },
      {
        onSuccess: () => {
          toast.success('Plano removido');
          setEditing(false);
        },
        onError: (err) => toast.error(errorMessage(err)),
      },
    );

  return (
    <Page className="max-w-3xl">
      <PageHeader
        eyebrow="Plano"
        title="Plano de estudo"
        description="Diga quando é a entrevista: o Algoky divide o que falta pelos seus dias de estudo e recalcula a meta todo dia."
      />
      {!plan || editing ? (
        <Card className="mt-8 p-6">
          <PlanForm me={me} today={d.today} onDone={plan ? () => setEditing(false) : undefined} />
        </Card>
      ) : (
        <div className="mt-8 space-y-6">
          <Card className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="flex items-center gap-2 text-sm text-muted">
                  <CalendarClock className="h-4 w-4" />
                  Entrevista em {formatLocalDate(plan.targetDate, true)}
                </p>
                <p className="mt-2 text-3xl font-semibold tabular-nums">
                  {plan.daysLeft === 0 ? 'Chegou o dia' : plural(plan.daysLeft, 'dia')}
                </p>
              </div>
              <Badge className={PLAN_STATUS[plan.status].className}>
                {PLAN_STATUS[plan.status].label}
              </Badge>
            </div>
            <div className="mt-5">
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="text-muted">
                  {plan.scope === 'essential' ? 'Problemas essenciais' : 'Todos os problemas'}
                </span>
                <span className="tabular-nums">
                  {plan.solved}/{plan.total}
                </span>
              </div>
              <ProgressBar value={plan.solved} max={plan.total} label="Progresso do plano" />
            </div>
            <p className="mt-4 text-sm text-muted">{paceMessage(plan)}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
                Editar plano
              </Button>
              <Button variant="ghost" size="sm" onClick={remove} loading={update.isPending}>
                Remover plano
              </Button>
            </div>
          </Card>
          <TodayList plan={plan} />
          <Weeks plan={plan} />
        </div>
      )}
    </Page>
  );
}
