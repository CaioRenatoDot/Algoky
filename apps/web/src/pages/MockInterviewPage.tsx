import {
  MOCK_FORMATS,
  MOCK_FORMAT_IDS,
  PROBLEMS_BY_SLUG,
  leetcodeUrl,
  pageMeta,
  pickMockProblems,
  type MockFormat,
} from '@algoky/shared';
import { clsx } from 'clsx';
import {
  Briefcase,
  Check,
  CheckCircle2,
  Code2,
  ExternalLink,
  EyeOff,
  MessageSquareText,
  RotateCcw,
  Timer,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Page, PageHeader } from '../components/AppShell.tsx';
import { DifficultyBadge } from '../components/ui/Badge.tsx';
import { Button, buttonClass } from '../components/ui/Button.tsx';
import { Card, CardHeader } from '../components/ui/Card.tsx';
import { ProgressBar } from '../components/ui/Progress.tsx';
import { Segmented } from '../components/ui/Segmented.tsx';
import { formatClock } from '../lib/focusTimer.ts';
import { DIFFICULTY_LABEL, patternName, plural } from '../lib/format.ts';
import {
  elapsedMinutes,
  mockInterview,
  readMockHistory,
  useMockSession,
  type MockSession,
} from '../lib/mockInterview.ts';
import { useStatuses } from '../lib/useStatuses.ts';

/** Com menos padrões começados, "só os que comecei" repetiria sempre os mesmos. */
const MIN_STARTED = 3;

type Scope = 'all' | 'started';

const RULES = [
  { icon: EyeOff, text: 'O padrão de cada problema fica escondido até o fim, como na entrevista.' },
  { icon: Timer, text: 'O cronômetro segue mesmo se você sair da página ou recarregar.' },
  {
    icon: MessageSquareText,
    text: 'Pense em voz alta: explique a ideia e a complexidade antes de codar.',
  },
];

function describeFormat(format: MockFormat) {
  const f = MOCK_FORMATS[format];
  return `${f.minutes} min · ${f.slots.map((d) => DIFFICULTY_LABEL[d]).join(' + ')}`;
}

function Setup() {
  const { statuses } = useStatuses();
  const [format, setFormat] = useState<MockFormat>('screening');
  const [scope, setScope] = useState<Scope>('all');
  const [history] = useState(readMockHistory);

  // Padrões com algum problema tentado ou resolvido.
  const started = useMemo(() => {
    const set = new Set<string>();
    for (const [slug, status] of statuses) {
      const pattern = status === 'todo' ? undefined : PROBLEMS_BY_SLUG.get(slug)?.pattern;
      if (pattern) set.add(pattern);
    }
    return set;
  }, [statuses]);
  const canScope = started.size >= MIN_STARTED;

  const start = () => {
    const problems = pickMockProblems({
      format,
      statuses,
      patterns: canScope && scope === 'started' ? started : undefined,
    });
    mockInterview.start(
      format,
      problems.map((p) => p.slug),
    );
  };

  return (
    <div className="mt-8 space-y-6">
      <Card className="p-6">
        <ul className="space-y-3">
          {RULES.map(({ icon: Icon, text }) => (
            <li key={text} className="flex gap-3 text-sm text-muted">
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
              {text}
            </li>
          ))}
        </ul>
        <div className="mt-6 space-y-5 border-t border-border pt-6">
          <div>
            <p className="mb-2 text-sm font-medium">Formato</p>
            <Segmented
              label="Formato"
              value={format}
              onChange={setFormat}
              options={MOCK_FORMAT_IDS.map((id) => ({ value: id, label: MOCK_FORMATS[id].label }))}
            />
            <p className="mt-2 text-sm text-muted">{describeFormat(format)}</p>
          </div>
          {canScope && (
            <div>
              <p className="mb-2 text-sm font-medium">Problemas de</p>
              <Segmented
                label="Problemas de"
                value={scope}
                onChange={setScope}
                options={[
                  { value: 'all', label: 'Todos os padrões' },
                  { value: 'started', label: 'Padrões que já comecei' },
                ]}
              />
            </div>
          )}
          <Button size="lg" icon={<Briefcase className="h-4 w-4" />} onClick={start}>
            Começar simulado
          </Button>
        </div>
      </Card>
      {history.length > 0 && (
        <Card>
          <CardHeader title="Últimos simulados" subtitle="Guardados neste navegador." />
          <ul className="divide-y divide-border px-5 pb-3 pt-2">
            {history.map((h) => (
              <li key={h.date} className="flex items-center gap-3 py-2.5 text-sm">
                {h.solved === h.total ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0 text-subtle" aria-hidden />
                )}
                <span className="font-medium">{MOCK_FORMATS[h.format].label}</span>
                <span className="text-muted">
                  {h.solved}/{h.total} em {h.minutes} min
                </span>
                <span className="ml-auto text-xs text-muted">
                  {new Date(h.date).toLocaleDateString('pt-BR', {
                    day: 'numeric',
                    month: 'short',
                  })}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

/** Botão de alternância para marcar o resultado de um problema. */
function MarkButton({
  pressed,
  tone = 'neutral',
  icon,
  onClick,
  children,
}: {
  pressed: boolean;
  tone?: 'success' | 'neutral';
  icon: ReactNode;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={clsx(
        'inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors',
        !pressed && 'border-transparent text-muted hover:bg-surface-2 hover:text-text',
        pressed && tone === 'success' && 'border-success/40 bg-success-soft text-success',
        pressed && tone === 'neutral' && 'border-border-strong bg-surface-2 text-text',
      )}
    >
      {icon}
      {children}
    </button>
  );
}

function Running({ session }: { session: MockSession }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);
  const remaining = Math.max(0, session.endAt - now);
  const total = session.endAt - session.startedAt;
  const marked = session.problems.filter((p) => p.result).length;

  useEffect(() => {
    document.title = `${formatClock(remaining)} · Simulado · Algoky`;
  }, [remaining]);
  useEffect(
    () => () => {
      document.title = pageMeta('/app/simulado').title;
    },
    [],
  );

  return (
    <div className="mt-8 space-y-6">
      <Card className="p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-muted">
              {MOCK_FORMATS[session.format].label} · {describeFormat(session.format)}
            </p>
            <p
              className={clsx(
                'mt-1 font-mono text-5xl font-semibold tabular-nums',
                remaining < 5 * 60_000 && 'text-accent',
              )}
              role="timer"
              aria-label="Tempo restante"
            >
              {formatClock(remaining)}
            </p>
          </div>
          <p className="text-sm text-muted">
            {marked} de {plural(session.problems.length, 'problema')} marcados
          </p>
        </div>
        <ProgressBar
          className="mt-4"
          value={total - remaining}
          max={total}
          label="Tempo decorrido"
        />
      </Card>

      <ol className="space-y-4">
        {session.problems.map((p, i) => {
          const problem = PROBLEMS_BY_SLUG.get(p.slug);
          if (!problem) return null;
          return (
            <li key={p.slug}>
              <Card className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted">
                      Problema {i + 1}
                    </p>
                    <h2 className="mt-1 text-lg font-semibold">
                      {problem.id}. {problem.title}
                    </h2>
                  </div>
                  <DifficultyBadge difficulty={problem.difficulty} />
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <a
                    href={leetcodeUrl(problem.slug)}
                    target="_blank"
                    rel="noreferrer"
                    className={buttonClass('secondary', 'sm')}
                  >
                    Abrir no LeetCode <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <span className="flex-1" />
                  <MarkButton
                    pressed={p.result === 'solved'}
                    tone="success"
                    icon={<Check className="h-4 w-4" />}
                    onClick={() =>
                      mockInterview.mark(p.slug, p.result === 'solved' ? null : 'solved')
                    }
                  >
                    Resolvi
                  </MarkButton>
                  <MarkButton
                    pressed={p.result === 'failed'}
                    icon={<X className="h-4 w-4" />}
                    onClick={() =>
                      mockInterview.mark(p.slug, p.result === 'failed' ? null : 'failed')
                    }
                  >
                    Não consegui
                  </MarkButton>
                </div>
              </Card>
            </li>
          );
        })}
      </ol>

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => mockInterview.finish()}>Encerrar simulado</Button>
        <Button
          variant="ghost"
          onClick={() => {
            if (window.confirm('Desistir do simulado? Nada será registrado.'))
              mockInterview.clear();
          }}
        >
          Desistir
        </Button>
      </div>
    </div>
  );
}

function summaryMessage(solved: number, total: number) {
  if (total > 0 && solved === total) return 'Mandou bem! Tente um formato mais difícil.';
  if (solved > 0) return 'Bom treino. Estude o padrão do que faltou e repita.';
  return 'Faz parte. Veja o padrão de cada um: na próxima ele salta aos olhos.';
}

function Summary({ session }: { session: MockSession }) {
  const solved = session.problems.filter((p) => p.result === 'solved').length;
  const total = session.problems.length;
  const timedOut = session.finishedAt === session.endAt;
  return (
    <div className="mt-8 space-y-6">
      <Card className="p-6">
        <p className="text-sm text-muted">
          {MOCK_FORMATS[session.format].label} ·{' '}
          {timedOut ? 'tempo esgotado' : `encerrado em ${elapsedMinutes(session)} min`}
        </p>
        <p className="mt-1 text-3xl font-semibold tabular-nums">
          {solved} de {plural(total, 'problema')}
        </p>
        <p className="mt-2 text-sm text-muted">{summaryMessage(solved, total)}</p>
        <p className="mt-1 text-xs text-subtle">
          O resultado foi registrado no seu progresso e nos minutos de foco.
        </p>
      </Card>

      <Card>
        <CardHeader title="Problema a problema" subtitle="Com o padrão revelado." />
        <ul className="divide-y divide-border px-5 pb-3 pt-2">
          {session.problems.map((p) => {
            const problem = PROBLEMS_BY_SLUG.get(p.slug);
            if (!problem) return null;
            return (
              <li key={p.slug} className="flex flex-wrap items-center gap-3 py-3">
                {p.result === 'solved' ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-success" aria-label="Resolvido" />
                ) : (
                  <XCircle className="h-5 w-5 shrink-0 text-subtle" aria-label="Não resolvido" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {problem.id}. {problem.title}
                  </p>
                  <p className="text-xs text-muted">
                    Padrão:{' '}
                    <Link
                      to={`/app/trilha/${problem.pattern}`}
                      className="font-medium text-text hover:text-accent"
                    >
                      {patternName(problem.pattern)}
                    </Link>
                    {p.result === 'solved' &&
                      p.at !== null &&
                      ` · resolvido em ${Math.max(1, Math.round(p.at / 60_000))} min`}
                  </p>
                </div>
                <Link
                  to={`/app/problemas/${problem.slug}`}
                  className={buttonClass('ghost', 'sm')}
                  aria-label={`Abrir ${problem.title} no editor`}
                >
                  <Code2 className="h-4 w-4" /> Editor
                </Link>
              </li>
            );
          })}
        </ul>
      </Card>

      <Button icon={<RotateCcw className="h-4 w-4" />} onClick={() => mockInterview.clear()}>
        Novo simulado
      </Button>
    </div>
  );
}

export default function MockInterviewPage() {
  const session = useMockSession();
  return (
    <Page className="max-w-3xl">
      <PageHeader
        eyebrow="Simulado"
        title="Simulado de entrevista"
        description="Problemas sorteados, tempo contado e sem dicas. No fim, você vê o padrão de cada um."
      />
      {!session ? (
        <Setup />
      ) : session.finishedAt ? (
        <Summary session={session} />
      ) : (
        <Running session={session} />
      )}
    </Page>
  );
}
