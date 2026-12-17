import { describe, expect, it } from 'vitest';
import { weakPatterns, type ReviewRating } from '../src/index.ts';

const of = (slug: string, ...ratings: ReviewRating[]) =>
  ratings.map((rating) => ({ slug, rating }));

describe('weakPatterns', () => {
  it('ordena do mais esquecido para o menos, com "Errei" pesando mais', () => {
    expect(
      weakPatterns([
        ...of('two-sum', 'hard', 'hard', 'hard'), // 50%
        ...of('3sum', 'again', 'again', 'good'), // 67%
        ...of('climbing-stairs', 'good', 'good', 'easy', 'hard'), // 12%: fora
      ]),
    ).toEqual([
      { pattern: 'two-pointers', reviews: 3, again: 2, hard: 0 },
      { pattern: 'arrays-hashing', reviews: 3, again: 0, hard: 3 },
    ]);
  });

  it('exige um mínimo de revisões e ignora problemas fora do catálogo', () => {
    expect(weakPatterns(of('two-sum', 'again', 'again'))).toEqual([]);
    expect(weakPatterns(of('nao-existe', 'again', 'again', 'again'))).toEqual([]);
  });
});
