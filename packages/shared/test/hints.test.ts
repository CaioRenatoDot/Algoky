import { describe, expect, it } from 'vitest';
import { PROBLEMS, PROBLEMS_BY_SLUG, PROBLEM_HINTS } from '../src/index.ts';

describe('dicas por problema', () => {
  it('todo problema essencial tem três dicas', () => {
    const missing = PROBLEMS.filter((p) => p.essential && PROBLEM_HINTS[p.slug]?.length !== 3);
    expect(missing.map((p) => p.slug)).toEqual([]);
  });

  it('só há dicas para problemas do catálogo, com texto curto e sem crases soltas', () => {
    for (const [slug, hints] of Object.entries(PROBLEM_HINTS)) {
      expect(PROBLEMS_BY_SLUG.has(slug), slug).toBe(true);
      for (const hint of hints) {
        expect(hint.trim().length, slug).toBeGreaterThan(20);
        expect(hint.length, slug).toBeLessThanOrEqual(260);
        expect((hint.match(/`/g) ?? []).length % 2, slug).toBe(0);
      }
    }
  });
});
