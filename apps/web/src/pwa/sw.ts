/// <reference lib="webworker" />
import { CACHE_PREFIX, OFFLINE_SHELL, STATIC_FILES, strategyFor } from './strategy.ts';

/**
 * Service worker do Algoky. O build troca o marcador abaixo pela versão e pela
 * lista de JS/CSS do bundle (ver o plugin `serviceWorker` no vite.config.ts),
 * então cada deploy instala um cache novo e apaga o anterior.
 */
declare const self: ServiceWorkerGlobalScope;

const BUILD = JSON.parse('__ALGOKY_BUILD__') as { version: string; assets: string[] };
const APP_CACHE = `${CACHE_PREFIX}app-${BUILD.version}`;
const PYODIDE_CACHE = `${CACHE_PREFIX}pyodide-${__PYODIDE_VERSION__}`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(APP_CACHE).then((cache) => cache.addAll([...STATIC_FILES, ...BUILD.assets])),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([APP_CACHE, PYODIDE_CACHE]);
      for (const name of await caches.keys())
        if (name.startsWith(CACHE_PREFIX) && !keep.has(name)) await caches.delete(name);
      await self.clients.claim();
    })(),
  );
});

// A página pede para trocar de versão quando a pessoa aceita atualizar.
self.addEventListener('message', (event) => {
  if ((event.data as { type?: string } | null)?.type === 'skip-waiting') void self.skipWaiting();
});

async function cacheFirst(request: Request, cacheName: string): Promise<Response> {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

async function networkFirstPage(request: Request): Promise<Response> {
  try {
    return await fetch(request);
  } catch (error) {
    const shell = await caches.match(OFFLINE_SHELL);
    if (shell) return shell;
    throw error;
  }
}

async function staleWhileRevalidate(event: FetchEvent): Promise<Response> {
  const cache = await caches.open(APP_CACHE);
  const hit = await cache.match(event.request);
  const fresh = fetch(event.request).then(async (response) => {
    if (response.ok) await cache.put(event.request, response.clone());
    return response;
  });
  if (hit) {
    event.waitUntil(fresh.catch(() => undefined));
    return hit;
  }
  return fresh;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  switch (strategyFor(url, self.location.origin, request.method, request.mode)) {
    case 'page':
      return event.respondWith(networkFirstPage(request));
    case 'asset':
      return event.respondWith(cacheFirst(request, APP_CACHE));
    case 'pyodide':
      return event.respondWith(cacheFirst(request, PYODIDE_CACHE));
    case 'static':
      return event.respondWith(staleWhileRevalidate(event));
    case 'network':
      return;
  }
});
