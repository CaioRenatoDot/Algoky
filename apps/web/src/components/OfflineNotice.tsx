import { WifiOff } from 'lucide-react';
import { useOnline } from '../lib/useOnline.ts';

/** Aviso discreto enquanto não há conexão. */
export function OfflineNotice() {
  const online = useOnline();
  if (online) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-3 bottom-20 z-40 mx-auto flex max-w-md items-start gap-2.5 rounded-xl border border-border bg-surface px-4 py-3 text-sm shadow-lg lg:bottom-4"
    >
      <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden />
      <p>
        <span className="font-medium">Sem conexão.</span>{' '}
        <span className="text-muted">
          Conteúdo e execução de código seguem funcionando; o progresso é salvo quando a conexão
          voltar (mantenha a aba aberta).
        </span>
      </p>
    </div>
  );
}
