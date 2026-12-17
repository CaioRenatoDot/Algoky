import { describe, expect, it } from 'vitest';
import { search, searchItems } from '../src/lib/search.ts';

const app = searchItems(true);
const titles = (q: string, items = app) => search(items, q).map((i) => i.title);

describe('busca rápida', () => {
  it('sem texto, sugere só páginas', () => {
    expect(search(app, '  ').every((i) => i.kind === 'page')).toBe(true);
  });

  it('acha pelo número exato antes de qualquer outra coisa', () => {
    expect(titles('1')[0]).toBe('1. Two Sum');
    expect(titles('#15')[0]).toBe('15. 3Sum');
  });

  it('ignora acento e caixa', () => {
    expect(titles('REVISAO')[0]).toBe('Revisão');
    expect(titles('arvores')).toContain('Árvores: BFS');
  });

  it('aceita palavras fora de ordem e o slug', () => {
    expect(titles('sum two')).toContain('1. Two Sum');
    expect(titles('two-sum')).toContain('1. Two Sum');
  });

  it('começo do título vem antes do meio', () => {
    const result = titles('two');
    expect(result.indexOf('Two Pointers')).toBeLessThan(result.indexOf('1. Two Sum'));
    expect(titles('graph')[0]).toMatch(/^Graphs/);
  });

  it('não acha nada para texto sem sentido', () => {
    expect(titles('zzzqqq')).toEqual([]);
  });

  it('sem conta, nunca leva a telas do app', () => {
    expect(searchItems(false).some((i) => i.to.startsWith('/app'))).toBe(false);
  });

  it('todo destino é único e os itens são distintos', () => {
    expect(new Set(app.map((i) => i.to)).size).toBe(app.length);
  });
});
