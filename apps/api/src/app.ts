import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import compress from '@fastify/compress';
import cookie from '@fastify/cookie';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import fastifyStatic from '@fastify/static';
import Fastify, {
  type FastifyError,
  type FastifyInstance,
  type FastifyReply,
  type FastifyRequest,
} from 'fastify';
import { ZodError } from 'zod';
import type { Config } from './config.ts';
import type { Database } from './db/database.ts';
import { HttpError } from './lib/errors.ts';
import { renderIndex, renderRobots, renderSitemap } from './lib/html.ts';
import { authRoutes } from './routes/auth.ts';
import { meRoutes } from './routes/me.ts';
import { studyRoutes } from './routes/study.ts';

const RUNNER_WORKER = /^\/assets\/runner\.worker-[\w-]+\.js$/;
/** Só arquivos estáticos (o Pyodide) podem ser baixados; a API fica fora de alcance. */
const runnerCsp = (origin: string) =>
  [
    "default-src 'none'",
    "script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval'",
    `connect-src ${origin}/assets/`,
  ].join('; ');

export interface AppContext {
  db: Database;
  config: Config;
  /** fetch para serviços externos (LeetCode); os testes injetam um falso. */
  fetch?: typeof fetch;
}

export async function buildApp(ctx: AppContext): Promise<FastifyInstance> {
  const { config } = ctx;
  const app = Fastify({
    logger: { level: config.logLevel },
    trustProxy: true,
    bodyLimit: 1024 * 1024,
  });

  app.decorateRequest('user', null);

  await app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:'],
        fontSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        upgradeInsecureRequests: config.cookieSecure ? [] : null,
      },
    },
    crossOriginEmbedderPolicy: false,
  });
  // O worker que executa o código do usuário ganha uma CSP própria: precisa de
  // eval para rodar o código, mas não pode acessar a rede (nem a API com a sessão).
  app.addHook('onSend', async (request, reply, payload) => {
    if (RUNNER_WORKER.test(request.url.split('?')[0]!))
      reply.header('content-security-policy', runnerCsp(`${request.protocol}://${request.host}`));
    return payload;
  });
  await app.register(compress, { global: true, threshold: 1024 });
  await app.register(cookie);
  await app.register(rateLimit, { global: false });

  app.setErrorHandler((error: FastifyError | Error, request, reply) => {
    if (error instanceof ZodError) {
      const first = error.issues[0];
      return reply.code(400).send({
        error: {
          code: 'validation',
          message: first?.message ?? 'Dados inválidos.',
          issues: error.issues,
        },
      });
    }
    if (error instanceof HttpError) {
      return reply
        .code(error.statusCode)
        .send({ error: { code: error.code, message: error.message } });
    }
    const status = 'statusCode' in error && error.statusCode ? error.statusCode : 500;
    if (status >= 500) request.log.error(error);
    const message =
      status === 429
        ? 'Muitas tentativas. Aguarde um minuto.'
        : status >= 500
          ? 'Erro interno do servidor.'
          : error.message;
    return reply
      .code(status)
      .send({ error: { code: status === 429 ? 'rate_limited' : 'error', message } });
  });

  app.get('/api/health', async () => {
    ctx.db.prepare('SELECT 1').get();
    return { status: 'ok' };
  });

  await app.register(authRoutes, ctx);
  await app.register(meRoutes, ctx);
  await app.register(studyRoutes, ctx);

  if (config.webDist && existsSync(join(config.webDist, 'index.html'))) {
    const template = readFileSync(join(config.webDist, 'index.html'), 'utf8');
    const origin = (request: FastifyRequest) => `${request.protocol}://${request.host}`;
    const sendIndex = (request: FastifyRequest, reply: FastifyReply, path: string) =>
      reply
        .header('cache-control', 'no-cache')
        .type('text/html; charset=utf-8')
        .send(renderIndex(template, path, origin(request)));

    app.get('/sitemap.xml', (request, reply) =>
      reply.type('application/xml; charset=utf-8').send(renderSitemap(origin(request))),
    );
    app.get('/robots.txt', (request, reply) =>
      reply.type('text/plain; charset=utf-8').send(renderRobots(origin(request))),
    );
    await app.register(fastifyStatic, {
      root: config.webDist,
      wildcard: false,
      // O index.html passa por sendIndex, que preenche as metatags da rota.
      index: false,
      globIgnore: ['**/index.html*'],
      preCompressed: true,
      setHeaders(reply, path) {
        // Arquivos com hash no nome podem ficar em cache para sempre; o index.html nunca.
        const immutable = path.startsWith(join(config.webDist!, 'assets'));
        reply.header(
          'cache-control',
          immutable ? 'public, max-age=31536000, immutable' : 'no-cache',
        );
      },
    });
    app.setNotFoundHandler((request, reply) => {
      // Só rotas do SPA recebem o index.html. Arquivos ausentes (ex.: um asset
      // antigo pedido por um cliente com cache de um deploy anterior) dão 404.
      const path = request.url.split('?')[0]!;
      const isSpaRoute =
        !path.startsWith('/api/') && !path.startsWith('/assets/') && !/\.[a-z0-9]+$/i.test(path);
      if (request.method === 'GET' && path === '/index.html') {
        return sendIndex(request, reply, '/');
      }
      if (request.method === 'GET' && isSpaRoute) {
        return sendIndex(request, reply, path);
      }
      return reply
        .code(404)
        .send({ error: { code: 'not_found', message: 'Rota não encontrada.' } });
    });
  } else {
    app.setNotFoundHandler((_request, reply) =>
      reply.code(404).send({ error: { code: 'not_found', message: 'Rota não encontrada.' } }),
    );
  }

  return app;
}
