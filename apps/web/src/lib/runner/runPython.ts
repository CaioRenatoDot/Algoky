import type { PyodideInterface } from 'pyodide';
import harness from './harness.py?raw';
import type { CaseOutcome, RunRequest } from './protocol.ts';

/** Prepara um Pyodide já carregado para executar soluções. */
export function installHarness(py: PyodideInterface) {
  py.runPython(harness);
}

/**
 * Executa o código Python do usuário em todos os casos. Erros que impedem
 * qualquer execução (sintaxe, método ausente) são lançados.
 */
export function runPython(
  py: PyodideInterface,
  req: Pick<RunRequest, 'code' | 'fn' | 'params' | 'returns' | 'mutates' | 'cases'>,
): CaseOutcome[] {
  const run = py.globals.get('run') as (...args: unknown[]) => string;
  try {
    const raw = run(
      req.code,
      req.fn,
      JSON.stringify(req.params),
      req.returns,
      JSON.stringify(req.mutates ?? null),
      JSON.stringify(req.cases),
    );
    const parsed = JSON.parse(raw) as { fatal?: string; results?: CaseOutcome[] };
    if (parsed.fatal) throw new Error(parsed.fatal);
    return parsed.results!.map((r) => ({ ...r, logs: r.logs ?? '' }));
  } finally {
    (run as unknown as { destroy?: () => void }).destroy?.();
  }
}
