import { WifiOff } from 'lucide-react';
import { Link, Navigate, Outlet, useLocation } from 'react-router';
import { useMe } from '../lib/queries.ts';
import { useOnline } from '../lib/useOnline.ts';
import { buttonClass } from './ui/Button.tsx';
import { EmptyState, ErrorState, PageLoader } from './ui/Feedback.tsx';

/** Sem conexão e sem sessão carregada: o app precisa do servidor para abrir. */
function OfflineGate() {
  return (
    <EmptyState
      className="min-h-[60vh] justify-center"
      icon={<WifiOff className="h-5 w-5" />}
      title="Sem conexão"
      description="Seu progresso fica no servidor, então o app precisa de internet para abrir. Enquanto isso, os padrões, guias e a tabela de Big-O funcionam offline."
      action={
        <Link to="/padroes" className={buttonClass('secondary')}>
          Estudar os padrões
        </Link>
      }
    />
  );
}

export function RequireAuth() {
  const { data: me, isPending, fetchStatus, error, refetch } = useMe();
  const location = useLocation();
  const online = useOnline();
  // Sem rede a sessão não carrega: ou a consulta fica pausada, ou falha (se a página abriu offline).
  if (me === undefined && (!online || fetchStatus === 'paused')) return <OfflineGate />;
  if (isPending) return <PageLoader />;
  if (error) return <ErrorState error={error} onRetry={() => void refetch()} />;
  if (!me)
    return (
      <Navigate
        to={`/entrar?next=${encodeURIComponent(location.pathname + location.search)}`}
        replace
      />
    );
  return <Outlet />;
}

/** Para telas públicas (login/cadastro): quem já está logado vai direto ao app. */
export function RedirectIfAuthed() {
  const { data: me, isPending } = useMe();
  if (isPending) return <PageLoader />;
  if (me) return <Navigate to="/app" replace />;
  return <Outlet />;
}
