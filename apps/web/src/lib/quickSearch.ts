import { useSyncExternalStore } from 'react';

let open = false;
const listeners = new Set<() => void>();

export function setQuickSearch(next: boolean) {
  if (open === next) return;
  open = next;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export const useQuickSearchOpen = () => useSyncExternalStore(subscribe, () => open);

const isMac = /Mac|iPhone|iPad/.test(navigator.platform);

export const QUICK_SEARCH_KEYS = isMac ? '⌘ K' : 'Ctrl K';

/** No Mac, Ctrl+K apaga até o fim da linha em campos de texto; por isso só ⌘K abre a busca. */
export const isQuickSearchShortcut = (e: KeyboardEvent) =>
  e.key.toLowerCase() === 'k' && !e.shiftKey && !e.altKey && (isMac ? e.metaKey : e.ctrlKey);
