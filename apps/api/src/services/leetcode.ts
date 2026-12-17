import { PROBLEMS_BY_SLUG, type LeetCodeRecent } from '@algoky/shared';
import { HttpError, notFound } from '../lib/errors.ts';

export const LEETCODE_GRAPHQL = 'https://leetcode.com/graphql';
/** O LeetCode só devolve as 20 soluções aceitas mais recentes de um perfil público. */
const LIMIT = 20;
const TIMEOUT_MS = 8000;

const QUERY = `query recentAcSubmissions($username: String!, $limit: Int!) {
  recentAcSubmissionList(username: $username, limit: $limit) { titleSlug }
}`;

interface GraphQlResponse {
  data?: { recentAcSubmissionList?: Array<{ titleSlug?: unknown }> | null } | null;
  errors?: Array<{ message?: string }>;
}

const unavailable = () =>
  new HttpError(
    502,
    'Não deu para falar com o LeetCode agora. Tente de novo mais tarde.',
    'upstream',
  );

/**
 * Soluções aceitas recentes de um perfil público do LeetCode, pela mesma API
 * GraphQL que o site deles usa. Só lê dados públicos; não precisa de login.
 */
export async function recentAccepted(
  username: string,
  fetchImpl: typeof fetch,
): Promise<LeetCodeRecent> {
  let body: GraphQlResponse;
  try {
    const res = await fetchImpl(LEETCODE_GRAPHQL, {
      method: 'POST',
      headers: { 'content-type': 'application/json', referer: 'https://leetcode.com/' },
      body: JSON.stringify({ query: QUERY, variables: { username, limit: LIMIT } }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw unavailable();
    body = (await res.json()) as GraphQlResponse;
  } catch (error) {
    throw error instanceof HttpError ? error : unavailable();
  }

  const list = body.data?.recentAcSubmissionList;
  if (!Array.isArray(list)) {
    if (body.errors?.length) throw notFound(`Perfil “${username}” não encontrado no LeetCode.`);
    throw unavailable();
  }
  const all = [
    ...new Set(list.map((s) => s.titleSlug).filter((s): s is string => typeof s === 'string')),
  ];
  const slugs = all.filter((s) => PROBLEMS_BY_SLUG.has(s));
  return { username, slugs, outsideCatalog: all.length - slugs.length };
}
