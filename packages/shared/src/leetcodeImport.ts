import { PROBLEMS, PROBLEMS_BY_SLUG } from './content/problems.ts';

export interface ImportMatch {
  /** Slugs do catálogo, sem repetição, na ordem em que apareceram. */
  slugs: string[];
  /** Trechos que não correspondem a nenhum problema do catálogo. */
  unknown: string[];
}

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const BY_ID = new Map(PROBLEMS.map((p) => [p.id, p.slug]));
const BY_TITLE = new Map(PROBLEMS.map((p) => [normalize(p.title), p.slug]));
const URL_SLUG = /^(?:https?:\/\/)?(?:www\.)?leetcode\.(?:com|cn)\/problems\/([a-z0-9-]+)\S*$/i;

/** Um trecho: link, número ("15" ou "15. 3Sum"), slug ou título. */
function matchOne(raw: string): string | null {
  const text = raw.trim();
  const url = URL_SLUG.exec(text);
  if (url) return PROBLEMS_BY_SLUG.has(url[1]!.toLowerCase()) ? url[1]!.toLowerCase() : null;
  const numbered = /^#?(\d+)(?:\.\s*[^,\n]*)?$/.exec(text);
  if (numbered) return BY_ID.get(Number(numbered[1])) ?? null;
  const lower = text.toLowerCase();
  if (PROBLEMS_BY_SLUG.has(lower)) return lower;
  return BY_TITLE.get(normalize(text)) ?? null;
}

/** Do mais forte para o mais fraco: linhas, vírgulas, espaços. */
const SEPARATORS = [/[\n;]+/, /,+/, /\s+/];

function walk(text: string, depth: number, out: { slugs: Set<string>; unknown: Set<string> }) {
  const whole = text.trim();
  if (!whole) return;
  const hit = matchOne(whole);
  if (hit) {
    out.slugs.add(hit);
    return;
  }
  for (let d = depth; d < SEPARATORS.length; d++) {
    const parts = whole.split(SEPARATORS[d]!).filter((p) => p.trim());
    if (parts.length < 2) continue;
    // Quebrar nos espaços só vale se algum pedaço for reconhecido: "Problema que não existe" fica inteiro.
    if (d === SEPARATORS.length - 1 && !parts.some((p) => matchOne(p))) break;
    for (const part of parts) walk(part, d + 1, out);
    return;
  }
  out.unknown.add(whole);
}

/**
 * Reconhece problemas do catálogo num texto colado: um por linha, ou vários
 * numa linha separados por vírgula ou espaço (ex.: "1, 15, 42" ou uma lista de
 * links). Cada trecho é tentado inteiro antes de ser quebrado, para títulos com
 * vírgula ou espaço ("Pow(x, n)", "Valid Anagram") continuarem funcionando.
 */
export function matchLeetCodeList(text: string): ImportMatch {
  const out = { slugs: new Set<string>(), unknown: new Set<string>() };
  walk(text, 0, out);
  return { slugs: [...out.slugs], unknown: [...out.unknown] };
}

/** Quantas revisões de problemas importados entram por dia, a partir de amanhã. */
export const IMPORT_REVIEWS_PER_DAY = 3;
/** Máximo de problemas por importação (o catálogo inteiro cabe). */
export const IMPORT_MAX = 500;
