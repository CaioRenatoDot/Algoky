import type { CaseOutcome, RunRequest } from './protocol.ts';
import { ListNode, TreeNode, toInput, toOutput } from './structures.ts';

const MAX_LOG = 4000;

function show(value: unknown): string {
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}

/** Mensagem curta para o usuário, sem a pilha de chamadas. */
export function describeError(err: unknown): string {
  if (err instanceof Error) return `${err.name}: ${err.message}`;
  return String(err);
}

/**
 * Executa JavaScript já transpilado: acha a função pedida (solta ou como
 * método de `Solution`, como no LeetCode) e roda cada caso, capturando o
 * console. Lança erro se a função não existir.
 */
export function runJs(
  js: string,
  req: Pick<RunRequest, 'fn' | 'params' | 'returns' | 'mutates' | 'cases'>,
): CaseOutcome[] {
  let logs: string[] = [];
  const console = {
    log: (...args: unknown[]) => logs.push(args.map(show).join(' ')),
  };
  Object.assign(console, {
    info: console.log,
    warn: console.log,
    error: console.log,
    debug: console.log,
  });
  // `fn` vem da especificação do problema (identificador confiável), nunca do usuário.
  const factory = new Function(
    'ListNode',
    'TreeNode',
    'console',
    `${js}\n;return () => typeof ${req.fn} === 'function' ? ${req.fn} : typeof Solution === 'function' ? ((s) => typeof s.${req.fn} === 'function' ? s.${req.fn}.bind(s) : undefined)(new Solution()) : undefined;`,
  ) as (...deps: unknown[]) => () => ((...args: unknown[]) => unknown) | undefined;
  const resolve = factory(ListNode, TreeNode, console);
  if (!resolve())
    throw new Error(`Não encontrei a função ${req.fn}. Mantenha o nome da assinatura.`);

  return req.cases.map((raw) => {
    logs = [];
    const args = structuredClone(raw).map((v, i) => toInput(v, req.params[i]!));
    const start = performance.now();
    try {
      const result = resolve()!(...args);
      const ms = performance.now() - start;
      const value =
        req.mutates === undefined
          ? toOutput(result, req.returns)
          : toOutput(args[req.mutates], req.params[req.mutates]!);
      // Garante algo que atravessa o postMessage e compara como JSON.
      const output =
        value === undefined ? undefined : (JSON.parse(JSON.stringify(value)) as unknown);
      return { output, logs: logs.join('\n').slice(0, MAX_LOG), ms };
    } catch (err) {
      return {
        error: describeError(err),
        logs: logs.join('\n').slice(0, MAX_LOG),
        ms: performance.now() - start,
      };
    }
  });
}
