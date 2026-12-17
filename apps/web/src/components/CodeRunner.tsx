import {
  EXAMPLE_COUNT,
  RUNNABLE_LANGUAGES,
  formatArgs,
  formatValue,
  judge,
  type RunSpec,
  type TemplateLanguage,
} from '@algoky/shared';
import { clsx } from 'clsx';
import { CheckCircle2, ChevronDown, Loader2, XCircle } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { runCode, type RunPhase } from '../lib/runner/client.ts';
import type { CaseOutcome } from '../lib/runner/protocol.ts';
import { RichText } from './RichText.tsx';
import { Button } from './ui/Button.tsx';

export interface CaseView extends CaseOutcome {
  args: unknown[];
  expected: unknown;
  passed: boolean;
}

export type RunState =
  | { status: 'idle' }
  | { status: 'busy'; phase: RunPhase }
  | { status: 'error'; error: string }
  | { status: 'done'; cases: CaseView[]; runId: number };

export const canRun = (language: TemplateLanguage) => RUNNABLE_LANGUAGES.includes(language);

/** Roda os casos do problema e confere cada saída. */
export function useCodeRunner(spec: RunSpec) {
  const [state, setState] = useState<RunState>({ status: 'idle' });
  const busy = useRef(false);
  const runs = useRef(0);
  const run = useCallback(
    async (code: string, language: TemplateLanguage) => {
      if (busy.current || !canRun(language)) return;
      busy.current = true;
      setState({ status: 'busy', phase: 'loading' });
      const outcome = await runCode(
        {
          language: language as 'typescript' | 'python',
          code,
          fn: spec.fn,
          params: spec.params.map(([, t]) => t),
          returns: spec.returns,
          mutates: spec.mutates,
          cases: spec.cases.map((c) => c.args),
        },
        (phase) => setState({ status: 'busy', phase }),
      );
      busy.current = false;
      if (!outcome.ok) return setState({ status: 'error', error: outcome.error });
      setState({
        status: 'done',
        runId: ++runs.current,
        cases: outcome.results.map((r, i) => {
          const { args, expected } = spec.cases[i]!;
          return {
            ...r,
            args,
            expected,
            passed: r.error === undefined && judge(spec, args, expected, r.output),
          };
        }),
      });
    },
    [spec],
  );
  return { state, run };
}

/** Enunciado próprio com os primeiros casos como exemplos. */
export function ProblemStatement({ spec }: { spec: RunSpec }) {
  return (
    <div className="space-y-3 text-sm leading-relaxed text-muted">
      {spec.statement.map((p) => (
        <p key={p}>
          <RichText text={p} />
        </p>
      ))}
      {spec.cases.slice(0, EXAMPLE_COUNT).map((c, i) => (
        <div
          key={i}
          className="rounded-lg bg-surface-2 px-3 py-2.5 font-mono text-xs leading-relaxed"
        >
          <p className="mb-1 font-sans text-xs font-medium text-text">Exemplo {i + 1}</p>
          <p className="break-words">
            <span className="text-subtle">Entrada: </span>
            {formatArgs(spec, c.args)}
          </p>
          <p className="break-words">
            <span className="text-subtle">Saída: </span>
            {formatValue(c.expected)}
          </p>
        </div>
      ))}
    </div>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: 'bad' | 'muted' }) {
  return (
    <div>
      <p className="mb-0.5 font-sans text-[11px] font-medium uppercase tracking-wide text-subtle">
        {label}
      </p>
      <pre
        className={clsx(
          'whitespace-pre-wrap break-words rounded-md bg-surface-2 px-2.5 py-1.5',
          tone === 'bad' && 'text-hard-text',
          tone === 'muted' && 'text-muted',
        )}
      >
        {value}
      </pre>
    </div>
  );
}

function CaseItem({
  spec,
  view,
  index,
  initiallyOpen,
}: {
  spec: RunSpec;
  view: CaseView;
  index: number;
  initiallyOpen: boolean;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <li className="rounded-lg border border-border">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm"
      >
        {view.passed ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-label="Passou" />
        ) : (
          <XCircle className="h-4 w-4 shrink-0 text-hard-text" aria-label="Falhou" />
        )}
        <span className="font-medium">Caso {index + 1}</span>
        {index < EXAMPLE_COUNT && <span className="text-xs text-muted">exemplo</span>}
        <span className="ml-auto font-mono text-xs text-subtle">
          {view.ms < 1 ? '<1' : Math.round(view.ms)} ms
        </span>
        <ChevronDown
          className={clsx('h-4 w-4 text-subtle transition-transform', open && 'rotate-180')}
        />
      </button>
      {open && (
        <div className="space-y-2 border-t border-border px-3 py-3 font-mono text-xs">
          <Row label="Entrada" value={formatArgs(spec, view.args)} />
          <Row label="Esperado" value={formatValue(view.expected)} />
          {view.error ? (
            <Row label="Erro" value={view.error} tone="bad" />
          ) : (
            <Row
              label="Sua saída"
              value={
                view.output === undefined && spec.returns !== 'void'
                  ? 'undefined (faltou um return?)'
                  : formatValue(view.output)
              }
              tone={view.passed ? undefined : 'bad'}
            />
          )}
          {view.logs && <Row label="Console" value={view.logs} tone="muted" />}
        </div>
      )}
    </li>
  );
}

/** Painel de resultados abaixo do editor. */
export function RunResults({
  spec,
  state,
  language,
  solved,
  onMarkSolved,
}: {
  spec: RunSpec;
  state: RunState;
  language: TemplateLanguage;
  solved: boolean;
  onMarkSolved: () => void;
}) {
  if (state.status === 'idle') {
    return (
      <p className="text-sm text-muted">
        Rode os {spec.cases.length} casos de teste com{' '}
        <span className="font-medium text-text">Executar</span> (Ctrl+Enter). Os dois primeiros são
        os exemplos do enunciado.
      </p>
    );
  }
  if (state.status === 'busy') {
    return (
      <p className="flex items-center gap-2 text-sm text-muted" aria-live="polite">
        <Loader2 className="h-4 w-4 animate-spin" />
        {state.phase === 'loading'
          ? language === 'python'
            ? 'Carregando o Python (alguns segundos, só na primeira vez)…'
            : 'Preparando o ambiente…'
          : 'Rodando os testes…'}
      </p>
    );
  }
  if (state.status === 'error') {
    return (
      <div aria-live="polite">
        <p className="flex items-center gap-2 text-sm font-medium text-hard-text">
          <XCircle className="h-4 w-4" /> Não deu para rodar
        </p>
        <pre className="mt-2 whitespace-pre-wrap break-words rounded-md bg-surface-2 px-3 py-2 font-mono text-xs text-hard-text">
          {state.error}
        </pre>
      </div>
    );
  }
  const passed = state.cases.filter((c) => c.passed).length;
  const all = passed === state.cases.length;
  const firstFail = state.cases.findIndex((c) => !c.passed);
  return (
    <div aria-live="polite">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p
          className={clsx(
            'flex items-center gap-2 text-sm font-semibold',
            all ? 'text-success' : 'text-hard-text',
          )}
        >
          {all ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
          {passed} de {state.cases.length} casos passaram
        </p>
        {all && !solved && (
          <Button size="sm" onClick={onMarkSolved} icon={<CheckCircle2 className="h-4 w-4" />}>
            Marcar como resolvido
          </Button>
        )}
      </div>
      <ul className="mt-3 space-y-2">
        {state.cases.map((view, i) => (
          <CaseItem
            key={`${state.runId}-${i}`}
            spec={spec}
            view={view}
            index={i}
            initiallyOpen={i === firstFail}
          />
        ))}
      </ul>
    </div>
  );
}
