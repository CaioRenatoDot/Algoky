import {
  PATTERNS_BY_ID,
  PROBLEMS_BY_SLUG,
  QUIZ_SIZE,
  buildQuiz,
  type QuizRound,
} from '@algoky/shared';
import { clsx } from 'clsx';
import { ArrowRight, Check, RotateCcw, Trophy, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { plural } from '../lib/format.ts';
import { useMe, useProgress } from '../lib/queries.ts';
import { Statement } from './PatternRecognizer.tsx';
import { Button } from './ui/Button.tsx';
import { Card } from './ui/Card.tsx';
import { Kbd } from './ui/Feedback.tsx';
import { ProgressBar } from './ui/Progress.tsx';
import { Segmented } from './ui/Segmented.tsx';

const BEST_KEY = 'algoky:quiz-best';
/** Com menos padrões que isso, "só os que comecei" daria rodadas curtas demais. */
const MIN_STARTED = 4;

type Scope = 'all' | 'started';

const readBest = () => Number(localStorage.getItem(BEST_KEY)) || 0;

function message(score: number, total: number) {
  const ratio = score / total;
  if (ratio === 1) return 'Gabaritou! Você reconhece os padrões de olho.';
  if (ratio >= 0.7) return 'Muito bom. Revise os que errou e tente de novo.';
  if (ratio >= 0.4) return 'Você está no caminho. Os sinais de cada padrão ajudam a decidir.';
  return 'Normal no começo. Leia os padrões que errou e jogue de novo.';
}

/** Quiz "Qual é o padrão?", usado na página pública e dentro do app. */
export function QuizGame({ linkBase }: { linkBase: '/padroes' | '/app/trilha' }) {
  const { data: me } = useMe();
  const { data: progress } = useProgress(!!me);
  // Padrões com algum problema tentado ou resolvido.
  const started = useMemo(() => {
    const set = new Set<string>();
    for (const state of progress?.values() ?? []) {
      const pattern =
        state.status === 'todo' ? undefined : PROBLEMS_BY_SLUG.get(state.slug)?.pattern;
      if (pattern) set.add(pattern);
    }
    return set;
  }, [progress]);
  const canScope = started.size >= MIN_STARTED;

  const [scope, setScope] = useState<Scope>('all');
  const [rounds, setRounds] = useState<QuizRound[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [best, setBest] = useState(readBest);

  const start = () => {
    setRounds(buildQuiz(QUIZ_SIZE, Math.random, scope === 'started' ? started : undefined));
    setIndex(0);
    setAnswers([]);
  };

  const round = rounds?.[index];
  const answer = answers[index];
  const finished = !!rounds && index >= rounds.length;
  const score = rounds ? answers.filter((a, i) => a === rounds[i]?.question.pattern).length : 0;

  const choose = (pattern: string) => {
    if (!round || answer) return;
    setAnswers((prev) => [...prev, pattern]);
  };
  const next = () => {
    if (!rounds || !answer) return;
    // O recorde só vale para rodadas completas, com todos os padrões.
    if (index + 1 === rounds.length && scope === 'all' && score > best) {
      localStorage.setItem(BEST_KEY, String(score));
      setBest(score);
    }
    setIndex((i) => i + 1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) return;
      if (!rounds) {
        if (e.key === 'Enter') start();
        return;
      }
      if (finished) {
        if (e.key === 'Enter') start();
        return;
      }
      if (!answer && round && ['1', '2', '3', '4'].includes(e.key)) {
        choose(round.options[Number(e.key) - 1]!);
      } else if (answer && e.key === 'Enter') {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!rounds) {
    return (
      <Card className="p-6 sm:p-8">
        <h2 className="text-xl font-semibold tracking-tight">Como funciona</h2>
        <ul className="mt-3 space-y-1.5 text-[15px] text-muted">
          <li>• {QUIZ_SIZE} enunciados curtos, um por padrão.</li>
          <li>• Escolha o padrão que resolve. Depois, veja os sinais que o denunciavam.</li>
          <li>• Não vale codar: o objetivo é reconhecer o padrão em segundos.</li>
        </ul>
        {canScope && (
          <div className="mt-6">
            <Segmented
              label="Perguntas"
              size="sm"
              value={scope}
              onChange={setScope}
              options={[
                { value: 'all', label: 'Todos os padrões' },
                { value: 'started', label: 'Só os que já comecei' },
              ]}
            />
          </div>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Button onClick={start} icon={<ArrowRight className="h-4 w-4" />}>
            Começar
          </Button>
          {best > 0 && (
            <span className="inline-flex items-center gap-1.5 text-sm text-muted">
              <Trophy className="h-4 w-4" /> Seu recorde: {best}/{QUIZ_SIZE}
            </span>
          )}
        </div>
      </Card>
    );
  }

  if (finished) {
    const mistakes = rounds.filter((r, i) => answers[i] !== r.question.pattern);
    return (
      <Card className="p-6 sm:p-8">
        <p className="text-sm font-medium text-muted">Resultado</p>
        <p className="mt-1 text-4xl font-semibold tabular-nums">
          {score}/{rounds.length}
        </p>
        <p className="mt-2 text-muted">{message(score, rounds.length)}</p>
        {mistakes.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-semibold">Para revisar</h3>
            <ul className="mt-2 divide-y divide-border rounded-xl border border-border">
              {mistakes.map((r) => {
                const pattern = PATTERNS_BY_ID.get(r.question.pattern)!;
                return (
                  <li key={r.question.id}>
                    <Link
                      to={`${linkBase}/${pattern.id}`}
                      className="group flex items-center gap-3 px-4 py-3 hover:bg-surface-2"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm">
                          <Statement text={r.question.text} reveal={false} />
                        </span>
                        <span className="mt-1 block text-xs font-medium text-accent">
                          {pattern.name}
                        </span>
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-subtle" aria-hidden />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button onClick={start} icon={<RotateCcw className="h-4 w-4" />}>
            Jogar de novo
          </Button>
          <span className="hidden text-xs text-muted sm:inline">
            ou aperte <Kbd>Enter</Kbd>
          </span>
        </div>
      </Card>
    );
  }

  const correct = round!.question.pattern;
  const right = answer === correct;
  const pattern = PATTERNS_BY_ID.get(correct)!;

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <ProgressBar
          value={index + (answer ? 1 : 0)}
          max={rounds.length}
          className="flex-1"
          label="Progresso do quiz"
        />
        <span className="text-sm text-muted tabular-nums">
          {index + 1} de {rounds.length}
        </span>
      </div>
      <Card className="overflow-hidden" key={round!.question.id}>
        <div className="animate-fade-up p-6 sm:p-8">
          <p className="text-sm font-medium text-muted">Qual padrão resolve?</p>
          <p className="mt-3 text-lg leading-relaxed sm:text-xl">
            “<Statement text={round!.question.text} reveal={!!answer} />”
          </p>
          <div className="mt-6 grid gap-2 sm:grid-cols-2" role="group" aria-label="Alternativas">
            {round!.options.map((option, i) => {
              const isCorrect = option === correct;
              const chosen = option === answer;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => choose(option)}
                  disabled={!!answer}
                  aria-pressed={chosen}
                  className={clsx(
                    'flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors',
                    !answer &&
                      'border-border bg-surface hover:border-border-strong hover:bg-surface-2',
                    answer && isCorrect && 'border-success bg-success-soft text-success',
                    answer && chosen && !isCorrect && 'border-hard/60 bg-hard/10 text-hard-text',
                    answer && !chosen && !isCorrect && 'border-border opacity-50',
                  )}
                >
                  <Kbd>{i + 1}</Kbd>
                  <span className="flex-1">{PATTERNS_BY_ID.get(option)?.name}</span>
                  {answer && isCorrect && <Check className="h-4 w-4" aria-label="certa" />}
                  {answer && chosen && !isCorrect && <X className="h-4 w-4" aria-label="errada" />}
                </button>
              );
            })}
          </div>
        </div>
        {answer && (
          <div
            className="animate-fade-up border-t border-border bg-surface-2/50 p-6 sm:px-8"
            aria-live="polite"
          >
            <p className={clsx('font-semibold', right ? 'text-success' : 'text-hard-text')}>
              {right ? 'Acertou!' : `Era ${pattern.name}.`}
            </p>
            <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{round!.question.why}</p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button onClick={next} icon={<ArrowRight className="h-4 w-4" />}>
                {index + 1 === rounds.length ? 'Ver resultado' : 'Próxima'}
              </Button>
              <Link
                to={`${linkBase}/${pattern.id}`}
                className="text-sm font-medium text-accent hover:underline"
              >
                Estudar {pattern.name}
              </Link>
              <span className="ml-auto hidden text-xs text-muted sm:inline">
                <Kbd>Enter</Kbd> continua
              </span>
            </div>
          </div>
        )}
      </Card>
      {!answer && (
        <p className="mt-3 text-center text-xs text-muted">
          Use as teclas <Kbd>1</Kbd> a <Kbd>4</Kbd>. {plural(rounds.length - index, 'pergunta')}{' '}
          {rounds.length - index === 1 ? 'restante' : 'restantes'}.
        </p>
      )}
    </div>
  );
}
