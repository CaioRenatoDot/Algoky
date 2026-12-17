import { PUBLIC_PATHS, pageMeta } from '@algoky/shared';

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};
const escape = (text: string) => text.replace(/[&<>"']/g, (c) => ESCAPES[c]!);

const META_BLOCK = /<!-- meta:start -->[\s\S]*?<!-- meta:end -->/;

/**
 * Troca as metatags padrão do index.html pelas da rota. Robôs de busca e de
 * prévia de link (WhatsApp, LinkedIn…) leem só este HTML, sem rodar o SPA.
 */
export function renderIndex(template: string, pathname: string, origin: string): string {
  const meta = pageMeta(pathname);
  const title = escape(meta.title);
  const description = escape(meta.description);
  const url = escape(origin + (pathname.replace(/\/+$/, '') || '/'));
  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    meta.indexable
      ? `<link rel="canonical" href="${url}" />`
      : '<meta name="robots" content="noindex" />',
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="Algoky" />',
    '<meta property="og:locale" content="pt_BR" />',
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${escape(origin)}/og.png" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta name="twitter:card" content="summary_large_image" />',
  ].join('\n    ');
  return template.replace(META_BLOCK, () => tags);
}

export function renderSitemap(origin: string): string {
  const urls = PUBLIC_PATHS.map((p) => `  <url><loc>${escape(origin + p)}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
}

export const renderRobots = (origin: string) =>
  `User-agent: *\nDisallow: /app\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`;
