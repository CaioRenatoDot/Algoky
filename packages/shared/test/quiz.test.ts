import { describe, expect, it } from 'vitest';
import { PATTERNS, PATTERNS_BY_ID, QUIZ, buildQuiz } from '../src/index.ts';

let seed = 1;
const rand = () => {
  seed = (seed * 1103515245 + 12345) % 2 ** 31;
  return seed / 2 ** 31;
};

describe('quiz: conteúdo', () => {
  it('ids únicos, padrões existentes e alternativas distintas do certo', () => {
    expect(new Set(QUIZ.map((x) => x.id)).size).toBe(QUIZ.length);
    for (const x of QUIZ) {
      const all = [x.pattern, ...x.distractors];
      expect(new Set(all).size, x.id).toBe(4);
      for (const p of all) expect(PATTERNS_BY_ID.has(p), `${x.id} → ${p}`).toBe(true);
    }
  });

  it('cobre todos os padrões, e todo enunciado destaca ao menos um sinal', () => {
    expect(new Set(QUIZ.map((x) => x.pattern)).size).toBe(PATTERNS.length);
    for (const x of QUIZ) expect(x.text, x.id).toMatch(/\[[^\]]+\]/);
  });
});

describe('quiz: rodada', () => {
  it('tem o tamanho pedido, sem padrão repetido, e a resposta está entre as opções', () => {
    for (let i = 0; i < 20; i++) {
      const round = buildQuiz(10, rand);
      expect(round).toHaveLength(10);
      expect(new Set(round.map((r) => r.question.pattern)).size).toBe(10);
      for (const r of round) expect(r.options).toContain(r.question.pattern);
    }
  });

  it('pode se limitar a alguns padrões', () => {
    const round = buildQuiz(10, rand, new Set(['stack', 'heap']));
    expect(round.map((r) => r.question.pattern).sort()).toEqual(['heap', 'stack']);
  });
});
