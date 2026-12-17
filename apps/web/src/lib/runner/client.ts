import type { CaseOutcome, RunMessage, RunRequest } from './protocol.ts';

/** Tempo máximo de execução de todos os casos, depois de carregado o ambiente. */
export const TIME_LIMIT_MS = 5000;
/** Carregar o ambiente (transpilador, Python) pode demorar na primeira vez. */
const LOAD_LIMIT_MS = 60_000;

export type RunOutcome = { ok: true; results: CaseOutcome[] } | { ok: false; error: string };
export type RunPhase = 'loading' | 'running';

let worker: Worker | null = null;
let nextId = 1;

function getWorker(): Worker {
  worker ??= new Worker(new URL('./runner.worker.ts', import.meta.url), {
    type: 'module',
    name: 'algoky-runner',
  });
  return worker;
}

/** Descarta o worker (laço infinito, erro fatal): o próximo run cria outro. */
function reset() {
  worker?.terminate();
  worker = null;
}

/**
 * Roda o código num worker isolado. Um laço infinito não trava a página: ao
 * estourar o tempo, o worker é encerrado.
 */
export function runCode(
  request: Omit<RunRequest, 'id'>,
  onPhase?: (phase: RunPhase) => void,
): Promise<RunOutcome> {
  const id = nextId++;
  const w = getWorker();
  return new Promise((resolve) => {
    let timer = setTimeout(
      () =>
        finish(
          { ok: false, error: 'O ambiente demorou demais para carregar. Tente de novo.' },
          true,
        ),
      LOAD_LIMIT_MS,
    );
    const finish = (outcome: RunOutcome, kill = false) => {
      clearTimeout(timer);
      w.removeEventListener('message', onMessage);
      w.removeEventListener('error', onError);
      if (kill) reset();
      resolve(outcome);
    };
    const onMessage = (event: MessageEvent<RunMessage>) => {
      const msg = event.data;
      if (msg.id !== id) return;
      if (msg.type === 'loading') onPhase?.('loading');
      else if (msg.type === 'started') {
        onPhase?.('running');
        clearTimeout(timer);
        timer = setTimeout(
          () =>
            finish(
              {
                ok: false,
                error: `Tempo limite de ${TIME_LIMIT_MS / 1000} s excedido. Há um laço infinito ou a solução é lenta demais?`,
              },
              true,
            ),
          TIME_LIMIT_MS,
        );
      } else if (msg.type === 'done') finish({ ok: true, results: msg.results });
      else finish({ ok: false, error: msg.error });
    };
    const onError = (event: ErrorEvent) => {
      event.preventDefault();
      finish({ ok: false, error: event.message || 'O executor parou inesperadamente.' }, true);
    };
    w.addEventListener('message', onMessage);
    w.addEventListener('error', onError);
    onPhase?.('loading');
    w.postMessage({ ...request, id } satisfies RunRequest);
  });
}
