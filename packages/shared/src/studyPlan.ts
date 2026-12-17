import { PATTERNS } from './content/patterns/index.ts';
import { PROBLEMS } from './content/problems.ts';
import { addDays, diffDays, weekday } from './dates.ts';
import { roadmapOrder } from './roadmap.ts';
import type { LocalDate, ProblemStatus } from './types.ts';

export const PLAN_SCOPES = ['essential', 'all'] as const;
export type PlanScope = (typeof PLAN_SCOPES)[number];

export interface PlanSettings {
  targetDate: LocalDate;
  scope: PlanScope;
  /** Dias de estudo por semana (1 a 7). */
  daysPerWeek: number;
}

export type PlanStatus = 'done' | 'on-track' | 'behind' | 'expired';

export interface PlanWeek {
  /** Domingo que abre a semana. */
  start: LocalDate;
  /** Quantos problemas por padrão, na ordem da trilha. */
  patterns: Array<{ pattern: string; count: number }>;
}

export interface StudyPlan extends PlanSettings {
  today: LocalDate;
  /** Dias de calendário até a data (hoje conta, a data não). */
  daysLeft: number;
  studyDaysLeft: number;
  total: number;
  solved: number;
  /** Meta de hoje, calculada com o que faltava no início do dia. */
  todayTarget: number;
  solvedToday: number;
  /** Próximos problemas para fechar a meta de hoje. */
  todayProblems: string[];
  status: PlanStatus;
  /** Problemas resolvidos por dia nas últimas duas semanas. */
  recentPerDay: number;
  /** Quando termina mantendo o ritmo recente; null sem ritmo ou se já terminou. */
  projectedFinish: LocalDate | null;
  weeks: PlanWeek[];
}

export const PLAN_RECENT_DAYS = 14;

/**
 * Monta o plano de hoje. Ele se recalcula todo dia com o que falta: quem
 * atrasa vê a meta subir, quem adianta vê a meta cair.
 */
export function studyPlan(input: {
  settings: PlanSettings;
  today: LocalDate;
  statuses: ReadonlyMap<string, ProblemStatus>;
  /** Problemas resolvidos hoje (que contam no plano). */
  solvedToday: number;
  /** Problemas resolvidos nos últimos PLAN_RECENT_DAYS dias, incluindo hoje. */
  solvedRecently: number;
}): StudyPlan {
  const { settings, today, statuses } = input;
  const scoped = PROBLEMS.filter((p) => settings.scope === 'all' || p.essential);
  const queue = roadmapOrder(scoped, PATTERNS).filter((p) => statuses.get(p.slug) !== 'solved');
  const total = scoped.length;
  const remaining = queue.length;
  const solvedToday = Math.min(input.solvedToday, total - remaining);

  const daysLeft = Math.max(0, diffDays(today, settings.targetDate));
  const studyDaysLeft =
    daysLeft === 0 ? 0 : Math.max(1, Math.ceil((daysLeft * settings.daysPerWeek) / 7));
  const todayTarget =
    studyDaysLeft === 0 ? 0 : Math.ceil((remaining + solvedToday) / studyDaysLeft);
  const todayProblems = queue.slice(0, Math.max(0, todayTarget - solvedToday)).map((p) => p.slug);

  const recentPerDay = input.solvedRecently / PLAN_RECENT_DAYS;
  const projectedFinish =
    remaining === 0 || recentPerDay === 0
      ? null
      : addDays(today, Math.ceil(remaining / recentPerDay) - 1);
  const status: PlanStatus =
    remaining === 0
      ? 'done'
      : daysLeft === 0
        ? 'expired'
        : projectedFinish !== null && projectedFinish < settings.targetDate
          ? 'on-track'
          : 'behind';

  // Distribui o que falta pelas semanas até a data, no mesmo ritmo da meta.
  const weeks: PlanWeek[] = [];
  if (studyDaysLeft > 0) {
    const perStudyDay = remaining / studyDaysLeft;
    let cursor = 0;
    let studyDays = 0;
    for (
      let start = addDays(today, -weekday(today));
      start < settings.targetDate;
      start = addDays(start, 7)
    ) {
      const from = start < today ? today : start;
      const to = addDays(start, 7) < settings.targetDate ? addDays(start, 7) : settings.targetDate;
      studyDays += (diffDays(from, to) * settings.daysPerWeek) / 7;
      const end = Math.min(remaining, Math.round(studyDays * perStudyDay));
      const counts = new Map<string, number>();
      for (const p of queue.slice(cursor, end))
        counts.set(p.pattern, (counts.get(p.pattern) ?? 0) + 1);
      cursor = end;
      weeks.push({ start, patterns: [...counts].map(([pattern, count]) => ({ pattern, count })) });
    }
    // Arredondamentos: o que sobrar vai para a última semana.
    const last = weeks.at(-1);
    if (last && cursor < remaining) {
      for (const p of queue.slice(cursor)) {
        const entry = last.patterns.find((x) => x.pattern === p.pattern);
        if (entry) entry.count++;
        else last.patterns.push({ pattern: p.pattern, count: 1 });
      }
    }
  }

  return {
    ...settings,
    today,
    daysLeft,
    studyDaysLeft,
    total,
    solved: total - remaining,
    todayTarget,
    solvedToday,
    todayProblems,
    status,
    recentPerDay,
    projectedFinish,
    weeks,
  };
}
