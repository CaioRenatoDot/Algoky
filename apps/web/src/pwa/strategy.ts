/**
 * Como o service worker trata cada pedido:
 * - `network`: passa direto, sem cache (API, outros sites, métodos que alteram);
 * - `page`: navegação; rede primeiro e, sem conexão, o app em cache;
 * - `asset`: arquivo com hash no nome; cache primeiro, nunca muda;
 * - `pyodide`: o Python, também imutável, num cache próprio por versão (só baixa quando usado);
 * - `static`: ícones, manifesto etc.; responde do cache e atualiza em segundo plano.
 */
export type Strategy = 'network' | 'page' | 'asset' | 'pyodide' | 'static';

export function strategyFor(url: URL, origin: string, method: string, mode: RequestMode): Strategy {
  if (method !== 'GET' || url.origin !== origin) return 'network';
  const path = url.pathname;
  if (path.startsWith('/api/')) return 'network';
  if (mode === 'navigate') return 'page';
  if (path.startsWith('/assets/pyodide-')) return 'pyodide';
  if (path.startsWith('/assets/')) return 'asset';
  if (path === '/sw.js' || path === '/sitemap.xml' || path === '/robots.txt') return 'network';
  return 'static';
}

/** Página usada quando não há conexão: o SPA resolve a rota no navegador. */
export const OFFLINE_SHELL = '/app';

/** Arquivos pequenos que o app usa em toda tela, guardados na instalação. */
export const STATIC_FILES = [
  OFFLINE_SHELL,
  '/favicon.svg',
  '/theme-init.js',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
];

export const CACHE_PREFIX = 'algoky-';
