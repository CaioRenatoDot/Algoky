import { Briefcase } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { toast } from 'sonner';
import { errorMessage } from '../lib/api.ts';
import { chime, formatClock, useFocusState } from '../lib/focusTimer.ts';
import { elapsedMinutes, mockInterview, useMockSession } from '../lib/mockInterview.ts';
import { useLogFocus, useProgress, useUpdateProblem } from '../lib/queries.ts';

/**
 * Montado no shell do app: encerra o simulado quando o tempo acaba (mesmo fora
 * da página), registra o resultado uma única vez e mostra o tempo restante.
 */
export function MockWatcher() {
  const session = useMockSession();
  const focus = useFocusState();
  const { data: progress } = useProgress();
  const update = useUpdateProblem();
  const logFocus = useLogFocus();
  const location = useLocation();
  const [now, setNow] = useState(() => Date.now());

  const running = !!session && !session.finishedAt;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setNow(Date.now());
      if (mockInterview.expire()) {
        chime();
        toast('Tempo esgotado!', { description: 'Veja como foi o simulado.' });
      }
    }, 500);
    return () => clearInterval(id);
  }, [running]);

  // Registra o resultado quando o simulado termina (precisa do progresso para
  // não rebaixar problemas já resolvidos).
  const pending = !!session?.finishedAt && !session.applied;
  useEffect(() => {
    if (!pending || !progress) return;
    const s = mockInterview.claimApply();
    if (!s) return;
    void (async () => {
      try {
        for (const p of s.problems) {
          const current = progress.get(p.slug)?.status ?? 'todo';
          if (p.result === 'solved' && current !== 'solved')
            await update.mutateAsync({ slug: p.slug, patch: { status: 'solved' } });
          else if (p.result !== 'solved' && current === 'todo')
            await update.mutateAsync({ slug: p.slug, patch: { status: 'attempted' } });
        }
        const minutes = Math.min(180, elapsedMinutes(s));
        if (minutes >= 1) await logFocus.mutateAsync({ minutes, slug: null });
      } catch (err) {
        toast.error(`Não foi possível registrar o simulado: ${errorMessage(err)}`);
      }
    })();
  }, [pending, progress, update, logFocus]);

  if (!running || location.pathname.startsWith('/app/simulado')) return null;
  // Sobe o indicador quando o de foco também está na tela.
  const stacked = focus.status !== 'idle' && !location.pathname.startsWith('/app/foco');
  return (
    <Link
      to="/app/simulado"
      className={
        'fixed right-4 z-40 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 font-mono text-sm font-semibold shadow-card hover:border-accent lg:right-6 ' +
        (stacked ? 'bottom-34 lg:bottom-20' : 'bottom-20 lg:bottom-6')
      }
      aria-label="Simulado em andamento"
    >
      <Briefcase className="h-4 w-4 text-accent" />
      {formatClock(Math.max(0, session.endAt - now))}
    </Link>
  );
}
