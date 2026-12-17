import { GUIDES, PATTERNS, PATTERNS_BY_ID, PROBLEMS, type Difficulty } from '@algoky/shared';
import { normalizeText } from './text.ts';

export type SearchKind = 'page' | 'pattern' | 'problem' | 'guide';

export interface SearchItem {
  kind: SearchKind;
  title: string;
  detail: string;
  to: string;
  difficulty?: Difficulty;
  /** Título normalizado, usado na ordenação. */
  key: string;
  /** Todo o texto pesquisável, normalizado. */
  text: string;
}

type RawItem = Omit<SearchItem, 'key' | 'text'> & { extra?: string };

const APP_PAGES: Array<[title: string, to: string, extra?: string]> = [
  ['Início', '/app', 'painel dashboard'],
  ['Trilha', '/app/trilha', 'roadmap padrões'],
  ['Problemas', '/app/problemas', 'catálogo'],
  ['Revisão', '/app/revisao', 'revisar'],
  ['Foco', '/app/foco', 'timer pomodoro'],
  ['Quiz: qual é o padrão?', '/app/quiz', 'treino reconhecer'],
  ['Plano de estudo', '/app/plano', 'entrevista data meta cronograma'],
  ['Simulado de entrevista', '/app/simulado', 'mock entrevista cronômetro treino'],
  ['Conquistas', '/app/conquistas'],
  ['Configurações', '/app/configuracoes', 'tema senha meta perfil'],
];
const PUBLIC_PAGES: typeof APP_PAGES = [
  ['Comece aqui', '/comece-aqui', 'iniciante'],
  ['Padrões', '/padroes', 'trilha'],
  ['Problemas', '/problemas', 'catálogo'],
  ['Quiz: qual é o padrão?', '/quiz', 'treino reconhecer'],
];
const SHARED_PAGES: typeof APP_PAGES = [
  ['Guias', '/guias'],
  ['Big-O', '/big-o', 'complexidade tempo espaço'],
];

/** Tudo o que a busca rápida encontra. Quem tem conta vai para as telas do app. */
export function searchItems(signedIn: boolean): SearchItem[] {
  const items: RawItem[] = [
    ...[...(signedIn ? APP_PAGES : PUBLIC_PAGES), ...SHARED_PAGES].map(
      ([title, to, extra]): RawItem => ({ kind: 'page', title, detail: 'Página', to, extra }),
    ),
    ...PATTERNS.map((p): RawItem => ({
      kind: 'pattern',
      title: p.name,
      detail: 'Padrão',
      to: `${signedIn ? '/app/trilha' : '/padroes'}/${p.id}`,
      extra: p.id,
    })),
    ...GUIDES.map((g): RawItem => ({
      kind: 'guide',
      title: g.title,
      detail: 'Guia',
      to: `/guias/${g.slug}`,
    })),
    ...PROBLEMS.map((p): RawItem => ({
      kind: 'problem',
      title: `${p.id}. ${p.title}`,
      detail: PATTERNS_BY_ID.get(p.pattern)!.name,
      to: signedIn ? `/app/problemas/${p.slug}` : `/problemas?q=${encodeURIComponent(p.title)}`,
      difficulty: p.difficulty,
      extra: p.slug,
    })),
  ];
  return items.map(({ extra = '', ...item }) => ({
    ...item,
    // O número do problema não conta como começo do título.
    key: normalizeText(item.title.replace(/^\d+\. /, '')),
    text: normalizeText(`${item.title} ${item.detail} ${extra}`),
  }));
}

/** Menor é melhor; null = não combina. */
function rank(item: SearchItem, query: string, words: string[]): number | null {
  if (item.kind === 'problem' && item.title.startsWith(`${query}. `)) return 0;
  if (!words.every((w) => item.text.includes(w))) return null;
  if (item.key === query) return 1;
  if (item.key.startsWith(query)) return 2;
  if (item.key.includes(` ${query}`)) return 3;
  if (item.key.includes(query)) return 4;
  return words.every((w) => item.key.includes(w)) ? 5 : 6;
}

/** Sem texto, sugere as páginas. A ordem original desempata: páginas, padrões, guias e problemas. */
export function search(items: SearchItem[], input: string, limit = 12): SearchItem[] {
  const query = normalizeText(input).trim().replace(/^#/, '').replace(/\s+/g, ' ');
  if (!query) return items.filter((i) => i.kind === 'page').slice(0, limit);
  const words = query.split(' ');
  return items
    .map((item) => ({ item, score: rank(item, query, words) }))
    .filter((r): r is { item: SearchItem; score: number } => r.score !== null)
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map((r) => r.item);
}
