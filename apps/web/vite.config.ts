import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { createReadStream, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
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

export default defineConfig({
  define: { __PYODIDE_VERSION__: JSON.stringify(PYODIDE_VERSION) },
  plugins: [
    react(),
    pyodide(),
    tailwindcss(),
    // Gera .br e .gz no build; a API serve as versões pré-comprimidas.
    compression({
      algorithms: ['brotliCompress', 'gzip'],
      // O padrão não inclui .wasm, que é a maior parte do Python (≈ 9,6 MB → ≈ 2,5 MB).
      include: [/\.(html|xml|css|json|js|mjs|svg|txt|wasm)$/],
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
