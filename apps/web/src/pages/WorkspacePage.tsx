import {
  PATTERNS_BY_ID,
  PROBLEMS_BY_SLUG,
  PROBLEM_HINTS,
  RUN_SPECS,
  TEMPLATE_LANGUAGES,
  leetcodeUrl,
  starterCode,
  type RunSpec,
  type ProblemState,
  type ProblemStatus,
  type TemplateLanguage,
} from '@algoky/shared';
import { clsx } from 'clsx';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Eye,
  FileCode2,
  Lightbulb,
  Play,
  Timer,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { CodeEditor } from '../components/CodeEditor.tsx';
import { ProblemStatement, RunResults, canRun, useCodeRunner } from '../components/CodeRunner.tsx';
import { RichText } from '../components/RichText.tsx';
import { DifficultyBadge } from '../components/ui/Badge.tsx';
import { Button, buttonClass } from '../components/ui/Button.tsx';
import { PageLoader } from '../components/ui/Feedback.tsx';
import { Textarea } from '../components/ui/Field.tsx';
import { Segmented } from '../components/ui/Segmented.tsx';
import { useMe, useProgress, useSaveDraft, useUpdateProblem } from '../lib/queries.ts';
import { useAutosave, type AutosaveStatus } from '../lib/useAutosave.ts';
import { NotFoundPage } from './NotFoundPage.tsx';

const LANG_LABEL: Record<TemplateLanguage, string> = {
  python: 'Python',
  typescript: 'TypeScript',
  java: 'Java',
};

function SaveStatus({ status }: { status: AutosaveStatus }) {
  const text = {
    idle: '',
    pending: 'Alterações não salvas',
    saving: 'Salvando…',
    saved: 'Salvo',
    error: 'Erro ao salvar',
  }[status];
  return (
    <span
      className={clsx('text-xs', status === 'error' ? 'text-hard-text' : 'text-muted')}
      aria-live="polite"
    >
      {text}
    </span>
  );
}

function Hint({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-lg border border-border">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm font-medium"
      >
        {title}
        {!open && (
          <span className="inline-flex items-center gap-1 text-xs font-normal text-muted">
            <Eye className="h-3.5 w-3.5" /> Revelar
          </span>
        )}
      </button>
      {open && (
        <div className="animate-fade-up border-t border-border px-3 py-3 text-sm text-muted">
          {children}
        </div>
      )}
    </div>
  );
}

/** Dicas do problema, reveladas uma de cada vez: cada uma destrava a seguinte. */
function ProblemHints({ hints }: { hints: readonly string[] }) {
  const [shown, setShown] = useState(0);
  return (
    <div className="space-y-2">
      {hints.slice(0, shown).map((hint, i) => (
        <p
          key={i}
          className="animate-fade-up rounded-lg border border-border px-3 py-2.5 text-sm text-muted"
        >
          <span className="font-medium text-text">Dica {i + 1}.</span> <RichText text={hint} />
        </p>
      ))}
      {shown < hints.length && (
        <button
          type="button"
          onClick={() => setShown((s) => s + 1)}
          className="flex w-full items-center justify-between gap-2 rounded-lg border border-dashed border-border-strong px-3 py-2.5 text-left text-sm font-medium hover:border-accent"
        >
          Dica {shown + 1} de {hints.length}
          <span className="inline-flex items-center gap-1 text-xs font-normal text-muted">
            <Eye className="h-3.5 w-3.5" /> Revelar
          </span>
        </button>
      )}
    </div>
  );
}

const EMPTY_SPEC: RunSpec = { fn: '', params: [], returns: 'void', statement: [], cases: [] };

export default function WorkspacePage() {
  const { slug } = useParams();
  const problem = slug ? PROBLEMS_BY_SLUG.get(slug) : undefined;
  const { data: me } = useMe();
  const { data: progress, isPending } = useProgress();
  if (!problem) return <NotFoundPage />;
  if (isPending || !me) return <PageLoader />;
  return (
    <Workspace
      key={problem.slug}
      slug={problem.slug}
      initialState={progress?.get(problem.slug)}
      preferred={me.preferredLanguage}
    />
  );
}

function Workspace({
  slug,
  initialState,
  preferred,
}: {
  slug: string;
  initialState: ProblemState | undefined;
  preferred: TemplateLanguage;
}) {
  const problem = PROBLEMS_BY_SLUG.get(slug)!;
  const pattern = PATTERNS_BY_ID.get(problem.pattern)!;
  const { data: progress } = useProgress();
  const state = progress?.get(slug) ?? initialState;
  const update = useUpdateProblem();
  const saveDraft = useSaveDraft();

  const [language, setLanguage] = useState<TemplateLanguage>(
    initialState?.codeLanguage ?? preferred,
  );
  const spec: RunSpec | undefined = RUN_SPECS[slug];
  // Sem código salvo, o editor começa com a assinatura do LeetCode.
  const [code, setCode] = useState(
    () =>
      initialState?.code ||
      (spec ? starterCode(spec, initialState?.codeLanguage ?? preferred) : ''),
  );
  const [notes, setNotes] = useState(initialState?.notes ?? '');
  const [copied, setCopied] = useState(false);

  const codeSave = useAutosave(
    (value) => saveDraft.mutateAsync({ slug, patch: { code: value, codeLanguage: language } }),
    initialState?.code ?? '',
  );
  const notesSave = useAutosave(
    (value) => saveDraft.mutateAsync({ slug, patch: { notes: value } }),
    initialState?.notes ?? '',
  );

  const changeLanguage = (next: TemplateLanguage) => {
    setLanguage(next);
    saveDraft.mutate({ slug, patch: { codeLanguage: next } });
    // Assinatura intocada acompanha a troca de linguagem.
    if (spec && (!code.trim() || code === starterCode(spec, language)))
      setCode(starterCode(spec, next));
  };
  const insertSignature = () => {
    if (!spec) return;
    const signature = starterCode(spec, language);
    const next = code.trim() ? `${code.trimEnd()}\n\n${signature}` : signature;
    setCode(next);
    codeSave.schedule(next);
  };
  const insertTemplate = () => {
    const template = pattern.templates[language];
    const next = code.trim() ? `${code.trimEnd()}\n\n${template}\n` : `${template}\n`;
    setCode(next);
    codeSave.schedule(next);
  };
  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  const setStatus = (status: ProblemStatus) => update.mutate({ slug, patch: { status } });
  const runner = useCodeRunner(spec ?? EMPTY_SPEC);
  const runnable = !!spec && canRun(language);
  const running = runner.state.status === 'busy';
  const run = () => {
    if (runnable) void runner.run(code, language);
  };

  // Ctrl+Enter (⌘+Enter) roda os testes, mesmo com o foco no editor.
  useEffect(() => {
    if (!spec) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        if (canRun(language)) void runner.run(code, language);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [spec, runner, code, language]);

  return (
    <div className="flex min-h-[calc(100dvh-57px)] flex-col lg:h-[calc(100dvh-57px)] lg:min-h-0">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to="/app/problemas"
            className="rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-text"
            aria-label="Voltar aos problemas"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <h1 className="truncate font-semibold">
              {problem.id}. {problem.title}
            </h1>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-muted">
              <DifficultyBadge difficulty={problem.difficulty} />
              <Link to={`/app/trilha/${pattern.id}`} className="hover:text-text">
                {pattern.name}
              </Link>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            label="Status"
            size="sm"
            value={state?.status ?? 'todo'}
            onChange={setStatus}
            options={[
              { value: 'todo', label: 'A fazer' },
              { value: 'attempted', label: 'Tentado' },
              { value: 'solved', label: 'Resolvido' },
            ]}
          />
          <a
            href={leetcodeUrl(slug)}
            target="_blank"
            rel="noreferrer"
            className={buttonClass('primary', 'sm')}
          >
            {spec ? 'Abrir no LeetCode' : 'Enunciado e envio'}{' '}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(320px,380px)_minmax(0,1fr)]">
        <aside className="space-y-6 overflow-y-auto border-b border-border p-4 sm:p-6 lg:border-b-0 lg:border-r">
          {spec ? (
            <section>
              <h2 className="mb-2 text-sm font-semibold">Enunciado</h2>
              <ProblemStatement spec={spec} />
              <p className="mt-3 text-xs text-muted">
                Rode os testes aqui mesmo. Para enviar, copie o código para o LeetCode: a assinatura
                já é a mesma.
              </p>
            </section>
          ) : (
            <section>
              <h2 className="text-sm font-semibold">Como usar</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Leia o enunciado no LeetCode, planeje e escreva sua solução aqui. O código e as
                notas são salvos automaticamente; para enviar, copie o código para o LeetCode.
              </p>
            </section>
          )}

          <section className="space-y-2">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold">
              <Lightbulb className="h-4 w-4 text-medium" /> Dicas
            </h2>
            <p className="text-xs text-muted">Revele só o necessário. Tente primeiro sem ajuda.</p>
            {PROBLEM_HINTS[slug] && (
              <>
                <h3 className="pt-1 text-xs font-medium uppercase tracking-wide text-subtle">
                  Deste problema
                </h3>
                <ProblemHints key={slug} hints={PROBLEM_HINTS[slug]} />
                <h3 className="pt-2 text-xs font-medium uppercase tracking-wide text-subtle">
                  Do padrão
                </h3>
              </>
            )}
            <Hint title="1. Qual padrão?">
              <p>
                <span className="font-medium text-text">{pattern.name}</span>: {pattern.tagline}
              </p>
            </Hint>
            <Hint title="2. Sinais do padrão">
              <ul className="space-y-1.5">
                {pattern.signals.map((s) => (
                  <li key={s}>
                    • <RichText text={s} />
                  </li>
                ))}
              </ul>
            </Hint>
            <Hint title="3. Complexidade esperada">
              <p className="font-mono text-[13px] text-text">
                {pattern.complexity.time} · {pattern.complexity.space}
              </p>
            </Hint>
            <Hint title="4. Template do padrão">
              <p>Insira o esqueleto do padrão no editor e adapte ao problema.</p>
              <Button
                size="sm"
                variant="secondary"
                className="mt-3"
                icon={<FileCode2 className="h-4 w-4" />}
                onClick={insertTemplate}
              >
                Inserir template ({LANG_LABEL[language]})
              </Button>
            </Hint>
          </section>

          <section>
            <div className="flex items-center justify-between">
              <label htmlFor="ws-notes" className="text-sm font-semibold">
                Notas
              </label>
              <SaveStatus status={notesSave.status} />
            </div>
            <Textarea
              id="ws-notes"
              className="mt-2 min-h-36 font-mono text-[13px]"
              placeholder="Ideia-chave, complexidade, o que fez você errar…"
              value={notes}
              maxLength={20_000}
              onChange={(e) => {
                setNotes(e.target.value);
                notesSave.schedule(e.target.value);
              }}
            />
          </section>

          <Link to={`/app/foco?problema=${slug}`} className={buttonClass('ghost', 'sm', 'w-full')}>
            <Timer className="h-4 w-4" /> Iniciar sessão de foco
          </Link>
        </aside>

        <section className="flex min-h-[480px] min-w-0 flex-col" aria-label="Editor">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2 sm:px-6">
            <Segmented
              label="Linguagem"
              size="sm"
              value={language}
              onChange={changeLanguage}
              options={TEMPLATE_LANGUAGES.map((l) => ({ value: l, label: LANG_LABEL[l] }))}
            />
            <div className="flex flex-wrap items-center gap-2">
              <SaveStatus status={codeSave.status} />
              {spec && (
                <Button size="sm" variant="ghost" onClick={insertSignature}>
                  Assinatura
                </Button>
              )}
              <Button
                size="sm"
                variant="ghost"
                icon={<FileCode2 className="h-4 w-4" />}
                onClick={insertTemplate}
              >
                Template
              </Button>
              <Button
                size="sm"
                variant="secondary"
                icon={
                  copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />
                }
                onClick={() => void copy()}
                disabled={!code.trim()}
              >
                {copied ? 'Copiado' : 'Copiar'}
              </Button>
              {spec && (
                <Button
                  size="sm"
                  icon={<Play className="h-4 w-4" />}
                  onClick={run}
                  loading={running}
                  disabled={!runnable || !code.trim()}
                  title={
                    runnable
                      ? 'Executar os testes (Ctrl+Enter)'
                      : 'Java ainda não roda no navegador'
                  }
                >
                  Executar
                </Button>
              )}
            </div>
          </div>
          <div className="min-h-[320px] flex-1 overflow-hidden lg:min-h-0">
            <CodeEditor
              value={code}
              language={language}
              onChange={(value) => {
                setCode(value);
                codeSave.schedule(value);
              }}
            />
          </div>
          {spec && (
            <div className="shrink-0 border-t border-border px-4 py-3 sm:px-6 lg:max-h-[40vh] lg:overflow-y-auto">
              {runnable ? (
                <RunResults
                  spec={spec}
                  state={runner.state}
                  language={language}
                  solved={state?.status === 'solved'}
                  onMarkSolved={() => setStatus('solved')}
                />
              ) : (
                <p className="text-sm text-muted">
                  {LANG_LABEL[language]} ainda não roda no navegador. Troque para Python ou
                  TypeScript para testar aqui.
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
