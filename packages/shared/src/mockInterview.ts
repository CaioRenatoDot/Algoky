import { PROBLEMS } from './content/problems.ts';
import type { Difficulty, Problem, ProblemStatus } from './types.ts';

/** Formatos de simulado: duração e dificuldade de cada problema, na ordem. */
export const MOCK_FORMATS = {
  screening: { label: 'Triagem', minutes: 45, slots: ['easy', 'medium'] },
  technical: { label: 'Técnica', minutes: 60, slots: ['medium', 'medium'] },
  challenge: { label: 'Desafio', minutes: 75, slots: ['medium', 'hard'] },
} as const satisfies Record<
  string,
  { label: string; minutes: number; slots: readonly Difficulty[] }
>;

export type MockFormat = keyof typeof MOCK_FORMATS;
export const MOCK_FORMAT_IDS = Object.keys(MOCK_FORMATS) as MockFormat[];

/**
 * Sorteia os problemas de um simulado. Para cada vaga de dificuldade, prefere
 * problemas ainda não resolvidos e de padrões diferentes dos já sorteados;
 * relaxa essas preferências só quando não há candidatos. Com `patterns`, fica
 * restrito a esses padrões (se nenhum problema deles servir, usa todos).
 */
export function pickMockProblems({
  format,
  statuses,
  rand = Math.random,
  patterns,
  problems = PROBLEMS,
}: {
  format: MockFormat;
  statuses: ReadonlyMap<string, ProblemStatus>;
  rand?: () => number;
  patterns?: ReadonlySet<string>;
  problems?: readonly Problem[];
}): Problem[] {
  const picked: Problem[] = [];
  for (const difficulty of MOCK_FORMATS[format].slots) {
    const scoped = problems.filter(
      (p) => p.difficulty === difficulty && !picked.some((q) => q.slug === p.slug),
    );
    const base = patterns
      ? scoped.filter((p) => patterns.has(p.pattern)).length > 0
        ? scoped.filter((p) => patterns.has(p.pattern))
        : scoped
      : scoped;
    const unsolved = (p: Problem) => statuses.get(p.slug) !== 'solved';
    const newPattern = (p: Problem) => !picked.some((q) => q.pattern === p.pattern);
    const tiers = [
      base.filter((p) => unsolved(p) && newPattern(p)),
      base.filter(unsolved),
      base.filter(newPattern),
      base,
    ];
    const pool = tiers.find((t) => t.length > 0);
    if (!pool) continue;
    picked.push(pool[Math.min(pool.length - 1, Math.floor(rand() * pool.length))]!);
  }
  return picked;
}
