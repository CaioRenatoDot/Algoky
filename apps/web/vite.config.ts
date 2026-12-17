import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { createHash } from 'node:crypto';
import { createReadStream, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { compression } from 'vite-plugin-compression2';

const PYODIDE_DIR = dirname(createRequire(import.meta.url).resolve('pyodide/package.json'));
const PYODIDE_VERSION = (
  JSON.parse(readFileSync(join(PYODIDE_DIR, 'package.json'), 'utf8')) as { version: string }
).version;
const PYODIDE_FILES: Record<string, string> = {
  'pyodide.mjs': 'text/javascript',
  'pyodide.asm.mjs': 'text/javascript',
  'pyodide.asm.wasm': 'application/wasm',
  'python_stdlib.zip': 'application/zip',
  'pyodide-lock.json': 'application/json',
};

/**
 * Serve o Pyodide (Python em WebAssembly) do próprio site, em
 * /assets/pyodide-<versão>/: no dev a partir do node_modules, no build como assets.
 */
function pyodide(): Plugin {
  const base = `/assets/pyodide-${PYODIDE_VERSION}/`;
  return {
    name: 'algoky-pyodide',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = req.url?.split('?')[0] ?? '';
        const file = path.startsWith(base) ? path.slice(base.length) : '';
        const type = PYODIDE_FILES[file];
        if (!type) return next();
        res.setHeader('content-type', type);
        createReadStream(join(PYODIDE_DIR, file)).pipe(res);
      });
    },
    generateBundle() {
      for (const file of Object.keys(PYODIDE_FILES))
        this.emitFile({
          type: 'asset',
          fileName: `${base.slice(1)}${file}`,
          source: readFileSync(join(PYODIDE_DIR, file)),
        });
    },
  };
}

/**
 * Gera o service worker (/sw.js) no build: compila src/pwa/sw.ts e injeta a
 * versão do deploy e a lista de JS/CSS para guardar na instalação (o Pyodide
 * fica de fora: só é baixado, e guardado, quando alguém roda Python).
 */
function serviceWorker(): Plugin {
  const MARK = '__ALGOKY_BUILD__';
  return {
    name: 'algoky-sw',
    apply: 'build',
    buildStart() {
      this.emitFile({
        type: 'chunk',
        id: resolve(import.meta.dirname, 'src/pwa/sw.ts'),
        fileName: 'sw.js',
      });
    },
    generateBundle(_options, bundle) {
      const sw = bundle['sw.js'];
      if (sw?.type !== 'chunk' || !sw.code.includes(MARK))
        return this.error('sw.js sem o marcador de build');
      if (sw.imports.length) return this.error('sw.js não pode importar outros chunks');
      const assets = Object.keys(bundle)
        .filter(
          (f) =>
            f.startsWith('assets/') && !f.startsWith('assets/pyodide-') && /\.(js|css)$/.test(f),
        )
        .sort()
        .map((f) => `/${f}`);
      const version = createHash('sha256').update(assets.join()).digest('hex').slice(0, 12);
      // O marcador está dentro de uma string JS: injeta o JSON já escapado para ela.
      sw.code = sw.code.replace(
        MARK,
        JSON.stringify(JSON.stringify({ version, assets })).slice(1, -1),
      );
    },
  };
}

export default defineConfig({
  define: { __PYODIDE_VERSION__: JSON.stringify(PYODIDE_VERSION) },
  plugins: [
    react(),
    pyodide(),
    serviceWorker(),
    tailwindcss(),
    // Gera .br e .gz no build; a API serve as versões pré-comprimidas.
    compression({
      algorithms: ['brotliCompress', 'gzip'],
      // O padrão não inclui .wasm, que é a maior parte do Python (≈ 9,6 MB → ≈ 2,5 MB).
      include: [/\.(html|xml|css|json|js|mjs|svg|txt|wasm|webmanifest)$/],
    }),
  ],
  server: {
    port: 5173,
    proxy: { '/api': { target: 'http://127.0.0.1:3333', changeOrigin: false } },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    rolldownOptions: {
      output: {
        advancedChunks: {
          groups: [
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|scheduler|react-router)[\\/]/,
            },
            { name: 'query', test: /node_modules[\\/]@tanstack[\\/]/ },
          ],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
  },
});
