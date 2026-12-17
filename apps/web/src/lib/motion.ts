import { useEffect, useRef, useState, type CSSProperties } from 'react';

/** O sistema pediu menos movimento? */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Estilo que atrasa a animação de entrada do elemento em `i` passos (ver a
 * regra [style*='--i'] em styles.css). O teto evita listas longas esperando.
 */
export function stagger(i: number, max = 10): CSSProperties {
  return { '--i': Math.min(Math.max(i, 0), max) } as CSSProperties;
}

/**
 * Conta de onde estava até `target` (começa de 0 na montagem). Com
 * movimento reduzido devolve o valor final direto.
 */
export function useCountUp(target: number, duration = 700): number {
  const [value, setValue] = useState(() => (prefersReducedMotion() ? target : 0));
  const from = useRef(value);

  useEffect(() => {
    if (prefersReducedMotion() || from.current === target) {
      from.current = target;
      setValue(target);
      return;
    }
    const start = from.current;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - (1 - p) ** 3;
      const current = Math.round(start + (target - start) * eased);
      from.current = current;
      setValue(current);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
}
