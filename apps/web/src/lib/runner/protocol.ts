import type { ArgType } from '@algoky/shared';

/** Mensagens entre a página e o worker que executa o código do usuário. */
export interface RunRequest {
  id: number;
  language: 'typescript' | 'python';
  code: string;
  fn: string;
  params: ArgType[];
  returns: ArgType;
  mutates?: number;
  cases: unknown[][];
}

export interface CaseOutcome {
  /** Saída já convertida para JSON (listas e árvores viram arrays). */
  output?: unknown;
  error?: string;
  logs: string;
  ms: number;
}

export type RunMessage =
  | { id: number; type: 'loading' }
  | { id: number; type: 'started' }
  | { id: number; type: 'done'; results: CaseOutcome[] }
  | { id: number; type: 'failed'; error: string };
