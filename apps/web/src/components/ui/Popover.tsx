import { clsx } from 'clsx';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';

/**
 * Menu suspenso simples (padrão "disclosure"): um botão abre um painel com
 * links. Fecha com Esc (devolvendo o foco ao botão), com clique fora, ao
 * escolher um item e ao mudar de rota.
 */
export function Popover({
  trigger,
  triggerClassName,
  triggerLabel,
  align = 'start',
  panelClassName,
  children,
}: {
  trigger: ReactNode | ((open: boolean) => ReactNode);
  triggerClassName?: string | ((open: boolean) => string);
  /** aria-label do botão, quando ele não tem texto visível. */
  triggerLabel?: string;
  align?: 'start' | 'end';
  panelClassName?: string;
  children: ReactNode | ((close: () => void) => ReactNode);
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  const { pathname } = useLocation();
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const close = () => setOpen(false);
  return (
    <div
      ref={root}
      className="relative"
      // Sair do menu com Tab fecha o painel.
      onBlur={(e) => {
        if (open && !root.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={triggerLabel}
        onClick={() => setOpen((o) => !o)}
        className={
          typeof triggerClassName === 'function' ? triggerClassName(open) : triggerClassName
        }
      >
        {typeof trigger === 'function' ? trigger(open) : trigger}
      </button>
      <div
        id={id}
        hidden={!open}
        className={clsx(
          // a animação recomeça sempre que o painel deixa de ser hidden
          'absolute top-full z-40 mt-2 animate-pop-in rounded-xl border border-border bg-surface p-1.5 shadow-lg',
          align === 'end' ? 'right-0 origin-top-right' : 'left-0 origin-top-left',
          panelClassName,
        )}
      >
        {typeof children === 'function' ? children(close) : children}
      </div>
    </div>
  );
}
