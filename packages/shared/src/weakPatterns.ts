import { PROBLEMS_BY_SLUG } from './content/problems.ts';
import type { ReviewRating } from './types.ts';

/** Janela considerada: o que foi difícil há muito tempo pode já ter sido aprendido. */
export const WEAK_PATTERN_DAYS = 90;
/** Abaixo disso, uma única revisão ruim distorceria o resultado. */
export const WEAK_PATTERN_MIN_REVIEWS = 3;
const MIN_SCORE = 0.3;

export interface WeakPattern {
  pattern: string;
  /** Revisões do padrão na janela. */
  reviews: number;
  again: number;
  hard: number;
}

/**
 * Padrões mais esquecidos nas revisões, do pior para o melhor.
 * "Errei" pesa 1 e "Difícil" pesa metade; só entram padrões com índice de 30% ou mais.
 */
export function weakPatterns(
  reviews: Iterable<{ slug: string; rating: ReviewRating }>,
  limit = 3,
): WeakPattern[] {
  const byPattern = new Map<string, WeakPattern>();
  for (const { slug, rating } of reviews) {
    const pattern = PROBLEMS_BY_SLUG.get(slug)?.pattern;
    if (!pattern) continue;
    const entry = byPattern.get(pattern) ?? { pattern, reviews: 0, again: 0, hard: 0 };
    entry.reviews++;
    if (rating === 'again') entry.again++;
    else if (rating === 'hard') entry.hard++;
    byPattern.set(pattern, entry);
  }
  const score = (p: WeakPattern) => (p.again + p.hard / 2) / p.reviews;
  return [...byPattern.values()]
    .filter((p) => p.reviews >= WEAK_PATTERN_MIN_REVIEWS && score(p) >= MIN_SCORE)
    .sort((a, b) => score(b) - score(a) || b.reviews - a.reviews)
    .slice(0, limit);
}
