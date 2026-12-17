import { describe, expect, it } from 'vitest';
import { matchLeetCodeList } from '../src/index.ts';

describe('matchLeetCodeList', () => {
  it('reconhece links, números, slugs e títulos', () => {
    const text = [
      'https://leetcode.com/problems/two-sum/description/',
      'leetcode.cn/problems/3sum',
      '217',
      '#242',
      '49. Group Anagrams',
      'valid-palindrome',
      'Top K Frequent Elements',
      'pow(X, n)',
    ].join('\n');
    expect(matchLeetCodeList(text)).toEqual({
      slugs: [
        'two-sum',
        '3sum',
        'contains-duplicate',
        'valid-anagram',
        'group-anagrams',
        'valid-palindrome',
        'top-k-frequent-elements',
        'powx-n',
      ],
      unknown: [],
    });
  });

  it('quebra linhas com vários itens e sem repetir', () => {
    expect(matchLeetCodeList('1, 15 42; 1\ntwo-sum')).toEqual({
      slugs: ['two-sum', '3sum', 'trapping-rain-water'],
      unknown: [],
    });
    expect(matchLeetCodeList('Valid Anagram, 42, Pow(x, n)')).toEqual({
      slugs: ['valid-anagram', 'trapping-rain-water'],
      unknown: ['Pow(x', 'n)'],
    });
    expect(matchLeetCodeList('1. Two Sum, 15. 3Sum').slugs).toEqual(['two-sum', '3sum']);
    expect(matchLeetCodeList('Valid Anagram, 42\nPow(x, n)').slugs).toEqual([
      'valid-anagram',
      'trapping-rain-water',
      'powx-n',
    ]);
  });

  it('separa o que não está no catálogo', () => {
    expect(matchLeetCodeList('1, 99999\nProblema que não existe\n\n')).toEqual({
      slugs: ['two-sum'],
      unknown: ['99999', 'Problema que não existe'],
    });
    expect(matchLeetCodeList('https://leetcode.com/problems/nao-existe/')).toEqual({
      slugs: [],
      unknown: ['https://leetcode.com/problems/nao-existe/'],
    });
  });
});
