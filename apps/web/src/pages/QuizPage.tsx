import { Navigate } from 'react-router';
import { Page, PageHeader } from '../components/AppShell.tsx';
import { PublicLayout } from '../components/PublicLayout.tsx';
import { QuizGame } from '../components/QuizGame.tsx';
import { useMe } from '../lib/queries.ts';

const DESCRIPTION =
  'Leia um enunciado curto e escolha o padrão que resolve. Reconhecer o padrão rápido é metade de uma entrevista.';

/** Versão pública: quem tem conta vai para o quiz dentro do app. */
export default function QuizPage() {
  const { data: me } = useMe();
  if (me) return <Navigate to="/app/quiz" replace />;
  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Qual é o padrão?</h1>
        <p className="mb-10 mt-4 text-lg leading-relaxed text-muted">{DESCRIPTION}</p>
        <QuizGame linkBase="/padroes" />
      </div>
    </PublicLayout>
  );
}

export function AppQuizPage() {
  return (
    <Page className="max-w-3xl">
      <PageHeader eyebrow="Quiz" title="Qual é o padrão?" description={DESCRIPTION} />
      <div className="mt-8">
        <QuizGame linkBase="/app/trilha" />
      </div>
    </Page>
  );
}
