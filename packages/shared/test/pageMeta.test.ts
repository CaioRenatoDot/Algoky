import { describe, expect, it } from 'vitest';
import { PUBLIC_PATHS, pageMeta } from '../src/index.ts';

describe('pageMeta', () => {
  it('toda página pública tem título único, descrição e pode ser indexada', () => {
    const metas = PUBLIC_PATHS.map(pageMeta);
    expect(new Set(metas.map((m) => m.title)).size).toBe(PUBLIC_PATHS.length);
    expect(metas.every((m) => m.indexable && m.description.length > 20)).toBe(true);
  });

  it('telas do app têm título, mas não são indexadas', () => {
    expect(pageMeta('/app/problemas/two-sum')).toMatchObject({
      title: 'Two Sum · Algoky',
      indexable: false,
    });
    expect(pageMeta('/app/foco').title).toBe('Foco · Algoky');
  });

  it('ignora barra final e trata rotas desconhecidas', () => {
    expect(pageMeta('/big-o/')).toEqual(pageMeta('/big-o'));
    for (const path of ['/nada', '/padroes/nada', '/constructor', '/guias/constructor'])
      expect(pageMeta(path).title).toBe('Página não encontrada · Algoky');
  });
});
