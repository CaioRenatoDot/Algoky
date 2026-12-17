import { addDays, toLocalDate } from '@algoky/shared';
import { afterEach, describe, expect, it } from 'vitest';
import { LEETCODE_GRAPHQL } from '../src/services/leetcode.ts';
import { createTestApp, registeredClient, type TestApp } from './helpers.ts';

let t: TestApp;
afterEach(() => t.close());

const today = () => toLocalDate(new Date(), 'America/Sao_Paulo');

describe('importar do LeetCode', () => {
  it('marca como resolvido sem XP, sem streak e com revisões espalhadas', async () => {
    t = await createTestApp();
    const client = await registeredClient(t.app);
    await client.patch('/api/progress/two-sum', { status: 'solved' });
    await client.patch('/api/progress/3sum', { status: 'attempted', notes: 'quase' });

    const slugs = ['two-sum', '3sum', 'valid-anagram', 'group-anagrams', 'nao-existe', 'jump-game'];
    const res = await client.post('/api/import/leetcode', { slugs });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.xpGained).toBe(0);
    expect(body.level.xp).toBe(10); // só o two-sum resolvido aqui
    expect(body.data).toEqual({
      imported: ['3sum', 'valid-anagram', 'group-anagrams', 'jump-game'],
      alreadySolved: ['two-sum'],
      unknown: ['nao-existe'],
      reviewsScheduled: 4,
    });

    const state = (await client.get('/api/progress/3sum')).json();
    expect(state).toMatchObject({ status: 'solved', notes: 'quase' });
    expect(state.firstSolvedAt).toBeTruthy();
    // 3 revisões por dia, a partir de amanhã.
    const due = await Promise.all(
      ['3sum', 'valid-anagram', 'group-anagrams', 'jump-game'].map(
        async (s) => (await client.get(`/api/progress/${s}`)).json().review.dueDate,
      ),
    );
    const d = today();
    expect(due).toEqual([addDays(d, 1), addDays(d, 1), addDays(d, 1), addDays(d, 2)]);

    // Nada disso conta como atividade de hoje: só o two-sum resolvido aqui.
    const dash = (await client.get('/api/dashboard')).json();
    expect(dash.dailyGoal.done).toBe(1);
    const solves = dash.recent.filter((a: { type: string }) => a.type === 'solve');
    expect(solves.map((a: { slug: string }) => a.slug)).toEqual(['two-sum']);
    expect(dash.totals.solved).toBe(5);
  });

  it('pode importar sem agendar revisões e valida o corpo', async () => {
    t = await createTestApp();
    const client = await registeredClient(t.app);
    const res = await client.post('/api/import/leetcode', {
      slugs: ['two-sum'],
      scheduleReviews: false,
    });
    expect(res.json().data.reviewsScheduled).toBe(0);
    expect((await client.get('/api/progress/two-sum')).json().review).toBeNull();
    expect((await client.post('/api/import/leetcode', { slugs: [] })).statusCode).toBe(400);
    const tooMany = Array.from({ length: 501 }, () => 'two-sum');
    expect((await client.post('/api/import/leetcode', { slugs: tooMany })).statusCode).toBe(400);
  });

  it('busca as soluções recentes do perfil, sem sair para a internet', async () => {
    const calls: Array<{ url: string; body: unknown }> = [];
    const fake: typeof fetch = async (url, init) => {
      calls.push({ url: String(url), body: JSON.parse(String(init?.body)) });
      return Response.json({
        data: {
          recentAcSubmissionList: [
            { titleSlug: 'two-sum' },
            { titleSlug: 'fora-do-catalogo' },
            { titleSlug: 'two-sum' },
            { titleSlug: 'climbing-stairs' },
          ],
        },
      });
    };
    t = await createTestApp({}, fake);
    const client = await registeredClient(t.app);

    const none = await client.get('/api/import/leetcode/recent');
    expect(none.statusCode).toBe(400);
    expect(none.json().error.code).toBe('no_leetcode_user');
    expect(calls).toHaveLength(0);

    await client.patch('/api/me/settings', { leetcodeUsername: 'perfil_teste' });
    const res = await client.get('/api/import/leetcode/recent');
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      username: 'perfil_teste',
      slugs: ['two-sum', 'climbing-stairs'],
      outsideCatalog: 1,
    });
    expect(calls[0]!.url).toBe(LEETCODE_GRAPHQL);
    expect(calls[0]!.body).toMatchObject({ variables: { username: 'perfil_teste', limit: 20 } });
  });

  it('explica quando o perfil não existe ou o LeetCode não responde', async () => {
    let mode: 'missing' | 'down' | 'throw' = 'missing';
    const fake: typeof fetch = async () => {
      if (mode === 'throw') throw new TypeError('fetch failed');
      if (mode === 'down') return new Response('erro', { status: 503 });
      return Response.json({
        data: { recentAcSubmissionList: null },
        errors: [{ message: 'That user does not exist.' }],
      });
    };
    t = await createTestApp({}, fake);
    const client = await registeredClient(t.app);
    await client.patch('/api/me/settings', { leetcodeUsername: 'ninguem' });

    const missing = await client.get('/api/import/leetcode/recent');
    expect(missing.statusCode).toBe(404);
    expect(missing.json().error.message).toContain('ninguem');
    mode = 'down';
    expect((await client.get('/api/import/leetcode/recent')).statusCode).toBe(502);
    mode = 'throw';
    expect((await client.get('/api/import/leetcode/recent')).statusCode).toBe(502);
  });

  it('exige login', async () => {
    t = await createTestApp();
    const res = await t.app.inject({ method: 'POST', url: '/api/import/leetcode', payload: {} });
    expect(res.statusCode).toBe(401);
  });
});
