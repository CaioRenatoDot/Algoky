import { describe, expect, it } from 'vitest';
import { strategyFor } from '../src/pwa/strategy.ts';

const O = 'https://algoky.dev';
const at = (path: string, mode: RequestMode = 'no-cors', method = 'GET', origin = O) =>
  strategyFor(new URL(path, origin), O, method, mode);

describe('estratégia de cache do service worker', () => {
  it('nunca guarda a API, outros sites nem pedidos que alteram dados', () => {
    expect(at('/api/auth/me', 'cors')).toBe('network');
    expect(at('/api/progress/two-sum', 'cors', 'PATCH')).toBe('network');
    expect(at('/app', 'navigate', 'POST')).toBe('network');
    expect(at('/x.js', 'no-cors', 'GET', 'https://cdn.exemplo.com')).toBe('network');
    // Nem uma navegação direta para a API (ex.: abrir /api/... na barra de endereço).
    expect(at('/api/me/export', 'navigate')).toBe('network');
  });

  it('separa páginas, assets com hash, Python e arquivos soltos', () => {
    expect(at('/app/problemas/two-sum?x=1', 'navigate')).toBe('page');
    expect(at('/', 'navigate')).toBe('page');
    expect(at('/assets/index-AbC123.js')).toBe('asset');
    expect(at('/assets/runner.worker-AbC_1.js')).toBe('asset');
    expect(at('/assets/pyodide-314.0.8/pyodide.asm.wasm', 'cors')).toBe('pyodide');
    expect(at('/icons/icon-192.png')).toBe('static');
    expect(at('/manifest.webmanifest', 'cors')).toBe('static');
  });

  it('o próprio service worker, o sitemap e o robots sempre vêm da rede', () => {
    for (const path of ['/sw.js', '/sitemap.xml', '/robots.txt']) expect(at(path)).toBe('network');
  });
});
