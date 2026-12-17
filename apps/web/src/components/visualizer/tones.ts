import type { CellTone } from './steps.ts';

/** Classes de cada tom de célula, usadas em todas as disposições (linha, grade, árvore). */
export const TONE_CLASS: Record<CellTone, string> = {
  default: 'border-border bg-surface',
  window: 'border-accent/50 bg-accent-soft',
  dim: 'border-border bg-surface-2 text-subtle opacity-50',
  found: 'border-success bg-success-soft text-success font-semibold',
  active: 'border-accent bg-accent text-accent-fg font-semibold',
  wall: 'border-border-strong bg-border-strong',
  bad: 'border-hard/60 bg-hard/12 text-hard-text',
  muted: 'border-border-strong bg-surface-3 text-muted',
  hidden: 'invisible',
};
