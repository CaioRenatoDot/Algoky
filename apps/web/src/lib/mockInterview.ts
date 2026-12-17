import { MOCK_FORMATS, type MockFormat } from '@algoky/shared';
import { useSyncExternalStore } from 'react';

/**
 * Simulado de entrevista em andamento ou recém-terminado, persistido no
 * localStorage: o cronômetro sobrevive a navegação, recarregamento e abas.
 */
export interface MockProblem {
  slug: string;
  /** null enquanto não marcado. */
  result: 'solved' | 'failed' | null;
  /** Milissegundos desde o início quando foi marcado. */
  at: number | null;
}

export interface MockSession {
  format: MockFormat;
  startedAt: number;
  endAt: number;
  problems: MockProblem[];
  /** Preenchido ao encerrar (pelo usuário ou pelo tempo). */
  finishedAt: number | null;
  /** Progresso e minutos de foco já registrados na API. */
  applied: boolean;
}

export interface MockHistoryEntry {
  format: MockFormat;
  date: number;
  solved: number;
  total: number;
  minutes: number;
}

const KEY = 'algoky:mock';
const HISTORY_KEY = 'algoky:mock-history';
const HISTORY_SIZE = 10;
const listeners = new Set<() => void>();
let cache: MockSession | null | undefined;

function load(): MockSession | null {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? 'null') as MockSession | null;
    return parsed && typeof parsed === 'object' && parsed.format in MOCK_FORMATS ? parsed : null;
  } catch {
    return null;
  }
}

function save(next: MockSession | null) {
  cache = next;
  try {
    if (next) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch {
    /* sem armazenamento: o simulado vale só nesta aba */
  }
  listeners.forEach((l) => l());
}

export function getMockSession(): MockSession | null {
  if (cache === undefined) cache = load();
  return cache;
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      cache = load();
      listeners.forEach((l) => l());
    }
  });
}

export function readMockHistory(): MockHistoryEntry[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]') as unknown;
    return Array.isArray(parsed) ? (parsed as MockHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

/** Minutos que o simulado durou de fato. */
export function elapsedMinutes(s: MockSession): number {
  const end = s.finishedAt ?? Math.min(Date.now(), s.endAt);
  return Math.round((end - s.startedAt) / 60_000);
}

export const mockInterview = {
  start(format: MockFormat, slugs: string[]) {
    const now = Date.now();
    save({
      format,
      startedAt: now,
      endAt: now + MOCK_FORMATS[format].minutes * 60_000,
      problems: slugs.map((slug) => ({ slug, result: null, at: null })),
      finishedAt: null,
      applied: false,
    });
  },
  mark(slug: string, result: MockProblem['result']) {
    const s = getMockSession();
    if (!s || s.finishedAt) return;
    save({
      ...s,
      problems: s.problems.map((p) =>
        p.slug === slug ? { slug, result, at: result ? Date.now() - s.startedAt : null } : p,
      ),
    });
  },
  /** Encerra o simulado; no máximo no fim do tempo. */
  finish() {
    const s = getMockSession();
    if (!s || s.finishedAt) return;
    save({ ...s, finishedAt: Math.min(Date.now(), s.endAt) });
  },
  /** Encerra se o tempo acabou. */
  expire(): boolean {
    const s = load();
    if (!s || s.finishedAt || Date.now() < s.endAt) return false;
    save({ ...s, finishedAt: s.endAt });
    return true;
  },
  /**
   * Reserva o registro do resultado: relê o storage para que, com várias abas,
   * só uma envie o progresso. Devolve a sessão a registrar, ou null.
   */
  claimApply(): MockSession | null {
    const s = load();
    if (!s || !s.finishedAt || s.applied) return null;
    save({ ...s, applied: true });
    const entry: MockHistoryEntry = {
      format: s.format,
      date: s.finishedAt,
      solved: s.problems.filter((p) => p.result === 'solved').length,
      total: s.problems.length,
      minutes: elapsedMinutes(s),
    };
    try {
      localStorage.setItem(
        HISTORY_KEY,
        JSON.stringify([entry, ...readMockHistory()].slice(0, HISTORY_SIZE)),
      );
    } catch {
      /* histórico é opcional */
    }
    return s;
  },
  /** Descarta o simulado (sem registrar nada se ainda não terminou). */
  clear() {
    save(null);
  },
};

export function useMockSession(): MockSession | null {
  return useSyncExternalStore(
    (cb) => (listeners.add(cb), () => listeners.delete(cb)),
    getMockSession,
    () => null,
  );
}
