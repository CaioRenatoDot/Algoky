import { useCallback, useEffect, useRef, useState } from 'react';

export type AutosaveStatus = 'idle' | 'pending' | 'saving' | 'saved' | 'error';

/**
 * Salva com atraso enquanto a pessoa digita. O que ainda estiver pendente é
 * salvo na hora ao sair da tela, trocar de aba ou fechar a página.
 */
export function useAutosave(
  save: (value: string) => Promise<unknown>,
  initial: string,
  delay = 1000,
) {
  const [status, setStatus] = useState<AutosaveStatus>('idle');
  /** Último valor enviado; null depois de um erro, para que qualquer valor seja reenviado. */
  const last = useRef<string | null>(initial);
  const pending = useRef<{ value: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const saveRef = useRef(save);

  useEffect(() => {
    saveRef.current = save;
  }, [save]);

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    const next = pending.current;
    if (!next) return;
    pending.current = null;
    last.current = next.value;
    setStatus('saving');
    try {
      await saveRef.current(next.value);
      if (!pending.current) setStatus('saved');
    } catch {
      last.current = null;
      pending.current ??= next;
      setStatus('error');
    }
  }, []);

  const schedule = useCallback(
    (value: string) => {
      clearTimeout(timer.current);
      if (value === last.current) {
        // Voltou ao que já está salvo (ex.: desfazer): não há nada a enviar.
        pending.current = null;
        setStatus((s) => (s === 'saving' ? s : 'saved'));
        return;
      }
      pending.current = { value };
      setStatus('pending');
      timer.current = setTimeout(() => void flush(), delay);
    },
    [delay, flush],
  );

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') void flush();
    };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      void flush();
    };
  }, [flush]);

  return { status, schedule };
}
