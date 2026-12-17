import { describe, expect, it } from 'vitest';
import { PATTERNS, PROBLEMS, roadmapOrder, studyPlan, type PlanSettings } from '../src/index.ts';

const ESSENTIALS = roadmapOrder(
  PROBLEMS.filter((p) => p.essential),
  PATTERNS,
);
const settings = (over: Partial<PlanSettings> = {}): PlanSettings => ({
  targetDate: '2027-01-31',
  scope: 'essential',
  daysPerWeek: 7,
  ...over,
});
const solved = (n: number) =>
  new Map(ESSENTIALS.slice(0, n).map((p) => [p.slug, 'solved' as const]));
const plan = (over: Partial<Parameters<typeof studyPlan>[0]> = {}) =>
  studyPlan({
    settings: settings(),
    today: '2027-01-01',
    statuses: new Map(),
    solvedToday: 0,
    solvedRecently: 0,
    ...over,
  });

describe('studyPlan', () => {
  it('divide o que falta pelos dias de estudo até a data', () => {
    const p = plan();
    expect(p.total).toBe(ESSENTIALS.length);
    expect(p.daysLeft).toBe(30);
    expect(p.studyDaysLeft).toBe(30);
    expect(p.todayTarget).toBe(Math.ceil(ESSENTIALS.length / 30));
    expect(p.todayProblems).toEqual(ESSENTIALS.slice(0, p.todayTarget).map((x) => x.slug));
  });

  it('com menos dias por semana, a meta diária sobe', () => {
    expect(plan({ settings: settings({ daysPerWeek: 3 }) }).studyDaysLeft).toBe(13);
  });

  it('o que foi resolvido hoje desconta da meta, sem mudá-la', () => {
    const before = plan();
    const after = plan({ statuses: solved(2), solvedToday: 2 });
    expect(after.todayTarget).toBe(before.todayTarget);
    expect(after.todayProblems).toHaveLength(before.todayTarget - 2);
  });

  it('a soma das semanas é exatamente o que falta', () => {
    for (const daysPerWeek of [1, 3, 5, 7]) {
      const p = plan({ settings: settings({ daysPerWeek }), statuses: solved(10) });
      const sum = p.weeks.flatMap((w) => w.patterns).reduce((s, x) => s + x.count, 0);
      expect(sum).toBe(p.total - 10);
    }
  });

  it('status conforme o ritmo das últimas duas semanas', () => {
    expect(plan().status).toBe('behind');
    expect(plan({ solvedRecently: 50 }).status).toBe('on-track');
    expect(plan({ statuses: solved(ESSENTIALS.length) }).status).toBe('done');
    expect(plan({ today: '2027-02-01' })).toMatchObject({ status: 'expired', todayProblems: [] });
  });

  it('a data de amanhã deixa tudo para hoje', () => {
    const p = plan({ today: '2027-01-30' });
    expect(p.studyDaysLeft).toBe(1);
    expect(p.todayTarget).toBe(ESSENTIALS.length);
  });
});
