import { describe, expect, it } from 'vitest';
import {
  MOCK_FORMATS,
  MOCK_FORMAT_IDS,
  PROBLEMS,
  pickMockProblems,
  type ProblemStatus,
} from '../src/index.ts';

/** Gerador determinístico para os sorteios. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 1103515245 + 12345) % 2 ** 31;
    return seed / 2 ** 31;
  };
}

describe('pickMockProblems', () => {
  it('segue as dificuldades do formato, sem repetir problema nem padrão', () => {
    for (const format of MOCK_FORMAT_IDS) {
      for (let s = 1; s <= 20; s++) {
        const picked = pickMockProblems({ format, statuses: new Map(), rand: seeded(s) });
        expect(picked.map((p) => p.difficulty)).toEqual([...MOCK_FORMATS[format].slots]);
        expect(new Set(picked.map((p) => p.pattern)).size).toBe(picked.length);
      }
    }
  });

  it('prefere problemas ainda não resolvidos', () => {
    const statuses = new Map<string, ProblemStatus>(
      PROBLEMS.filter((p) => p.slug !== 'two-sum').map((p) => [p.slug, 'solved']),
    );
    const easy = PROBLEMS.find((p) => p.slug === 'two-sum')!;
    expect(easy.difficulty).toBe('easy');
    const picked = pickMockProblems({ format: 'screening', statuses, rand: seeded(3) });
    expect(picked[0]!.slug).toBe('two-sum');
    // Sem não resolvidos de dificuldade média, volta para os já resolvidos.
    expect(picked[1]!.difficulty).toBe('medium');
  });

  it('respeita os padrões escolhidos e cai para todos quando não há candidatos', () => {
    const patterns = new Set([PROBLEMS[0]!.pattern]);
    const picked = pickMockProblems({
      format: 'technical',
      statuses: new Map(),
      rand: seeded(7),
      patterns,
    });
    expect(picked).toHaveLength(2);
    const inScope = PROBLEMS.filter((p) => patterns.has(p.pattern) && p.difficulty === 'medium');
    // Vagas que o padrão consegue preencher ficam dentro dele.
    expect(patterns.has(picked[0]!.pattern)).toBe(inScope.length > 0);
  });
});
