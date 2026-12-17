/// <reference lib="webworker" />
import type { RunMessage, RunRequest } from './protocol.ts';
import { describeError, runJs } from './runJs.ts';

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

self.onmessage = async (event: MessageEvent<RunRequest>) => {
  const req = event.data;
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
