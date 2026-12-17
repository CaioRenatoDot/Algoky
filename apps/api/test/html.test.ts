import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestApp, type TestApp } from './helpers.ts';

let dir: string;
let t: TestApp;
beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'algoky-web-'));
  writeFileSync(
    join(dir, 'index.html'),
    '<head><!-- meta:start --><title>Padrão</title><!-- meta:end --></head><div id="root"></div>',
  );
  writeFileSync(join(dir, 'favicon.svg'), '<svg/>');
  writeFileSync(join(dir, 'sw.js'), 'self.addEventListener("fetch", () => {});');
  writeFileSync(join(dir, 'manifest.webmanifest'), '{"name":"Algoky"}');
  mkdirSync(join(dir, 'assets'));
  writeFileSync(join(dir, 'assets', 'runner.worker-AbC_1.js'), 'self.onmessage = null;');
  writeFileSync(join(dir, 'assets', 'index-XyZ.js'), 'console.log(1);');
  t = await createTestApp({ WEB_DIST: dir });
});
afterAll(async () => {
  await t.close();
  rmSync(dir, { recursive: true });
});

const get = (url: string, headers = {}) => t.app.inject({ url, headers });

describe('HTML por rota', () => {
  it.each([
    ['/', 'Algoky · Estude LeetCode com constância'],
    ['/index.html', 'Algoky · Estude LeetCode com constância'],
    ['/padroes/two-pointers?x=1', 'Two Pointers · Padrões · Algoky'],
  ])('%s recebe o próprio título', async (url, title) => {
    const res = await get(url, { host: 'algoky.dev' });
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/html/);
    expect(res.headers['cache-control']).toBe('no-cache');
    expect(res.body).toContain(`<title>${title}</title>`);
    expect(res.body).not.toContain('<title>Padrão</title>');
    expect(res.body).toContain('content="http://algoky.dev/og.png"');
    expect(res.body).toContain('<div id="root">');
  });

  it('usa https quando o proxy informa', async () => {
    const res = await get('/big-o', { host: 'algoky.dev', 'x-forwarded-proto': 'https' });
    expect(res.body).toContain('<link rel="canonical" href="https://algoky.dev/big-o" />');
  });

  it('telas do app não são indexadas', async () => {
    const res = await get('/app/trilha');
    expect(res.body).toContain('noindex');
    expect(res.body).not.toContain('canonical');
  });

  it('escapa a URL pedida', async () => {
    const res = await get('/x"><script>alert(1)</script>');
    expect(res.body).not.toContain('<script>alert');
  });

  it('serve sitemap, robots e arquivos estáticos', async () => {
    const sitemap = await get('/sitemap.xml', { host: 'algoky.dev' });
    expect(sitemap.headers['content-type']).toMatch(/xml/);
    expect(sitemap.body).toContain('<loc>http://algoky.dev/padroes/stack</loc>');
    expect((await get('/robots.txt')).body).toContain('/sitemap.xml');
    expect((await get('/favicon.svg')).body).toBe('<svg/>');
    expect((await get('/assets/antigo.js')).statusCode).toBe(404);
  });
});

describe('PWA', () => {
  it('o service worker nunca fica em cache no navegador', async () => {
    const res = await get('/sw.js');
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toMatch(/javascript/);
    expect(res.headers['cache-control']).toBe('no-cache');
  });

  it('serve o manifesto com o tipo certo', async () => {
    const res = await get('/manifest.webmanifest');
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toMatch(/application\/manifest\+json/);
  });
});

describe('CSP do executor de código', () => {
  it('o worker pode usar eval, mas não acessar a rede', async () => {
    const res = await get('/assets/runner.worker-AbC_1.js');
    expect(res.statusCode).toBe(200);
    const csp = res.headers['content-security-policy'];
    expect(csp).toContain("'unsafe-eval'");
    expect(csp).toContain('connect-src http://localhost:80/assets/');
    expect(csp).not.toMatch(/connect-src[^;]*'self'/);
  });

  it('o resto do site continua sem eval', async () => {
    for (const url of ['/assets/index-XyZ.js', '/']) {
      const csp = (await get(url)).headers['content-security-policy'];
      expect(csp).toContain("script-src 'self'");
      expect(csp).not.toContain('unsafe-eval');
    }
  });
});
