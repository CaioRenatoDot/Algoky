/// <reference lib="webworker" />
import type { PyodideInterface } from 'pyodide';
import type { RunMessage, RunRequest } from './protocol.ts';
import { describeError, runJs } from './runJs.ts';
import { installHarness, runPython } from './runPython.ts';

/**
 * Worker que executa o código do usuário, isolado da página. O servidor entrega
 * este arquivo com uma CSP própria: permite eval (necessário para rodar o código)
 * e proíbe rede, então o código não alcança a API com a sessão do usuário.
 */
declare const self: DedicatedWorkerGlobalScope;

const post = (message: RunMessage) => self.postMessage(message);

async function transpile(code: string): Promise<string> {
  const { transform } = await import('sucrase');
  return transform(code, { transforms: ['typescript'], disableESTransforms: true }).code;
}

let python: Promise<PyodideInterface> | undefined;

/** Carrega o Pyodide uma vez por worker (alguns segundos na primeira vez). */
function loadPython(): Promise<PyodideInterface> {
  python ??= (async () => {
    const base = new URL(`/assets/pyodide-${__PYODIDE_VERSION__}/`, self.location.origin).href;
    const { loadPyodide } = (await import(
      /* @vite-ignore */ `${base}pyodide.mjs`
    )) as typeof import('pyodide');
    const py = await loadPyodide({ indexURL: base });
    installHarness(py);
    return py;
  })().catch((err: unknown) => {
    python = undefined;
    throw err;
  });
  return python;
}

self.onmessage = async (event: MessageEvent<RunRequest>) => {
  const req = event.data;
  if (req.language === 'python') {
    try {
      post({ id: req.id, type: 'loading' });
      const py = await loadPython();
      post({ id: req.id, type: 'started' });
      post({ id: req.id, type: 'done', results: runPython(py, req) });
    } catch (err) {
      post({ id: req.id, type: 'failed', error: err instanceof Error ? err.message : String(err) });
    }
    return;
  }
  try {
    let js: string;
    try {
      js = await transpile(req.code);
    } catch (err) {
      post({ id: req.id, type: 'failed', error: `Erro de sintaxe: ${describeError(err)}` });
      return;
    }
    post({ id: req.id, type: 'started' });
    post({ id: req.id, type: 'done', results: runJs(js, req) });
  } catch (err) {
    post({ id: req.id, type: 'failed', error: describeError(err) });
  }
};
