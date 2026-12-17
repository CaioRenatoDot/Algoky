import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { prefersReducedMotion, stagger } from '../lib/motion.ts';

interface RevealProps {
  as?: 'div' | 'section' | 'li';
  /** posição na sequência, para escalonar vizinhos */
  i?: number;
  className?: string;
  id?: string;
  children: ReactNode;
}

/**
 * Aparece suavemente quando entra na tela. Falha aberto: sem JS, sem
 * IntersectionObserver, com movimento reduzido ou já visível na montagem, o
 * conteúdo nunca é escondido.
 */
export function Reveal({ as: Tag = 'div', i, className, id, children }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window) || prefersReducedMotion()) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.dataset.reveal = 'pending';
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          el.dataset.reveal = 'in';
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      delete el.dataset.reveal;
    };
  }, []);

  return (
    <Tag
      ref={ref as never}
      id={id}
      className={className}
      style={i === undefined ? undefined : stagger(i)}
    >
      {children}
    </Tag>
  );
}
