import { GUIDES, GUIDES_BY_SLUG } from './content/guides.ts';
import { PATTERNS, PATTERNS_BY_ID } from './content/patterns/index.ts';
import { PROBLEMS, PROBLEMS_BY_SLUG } from './content/problems.ts';

export interface PageMeta {
  title: string;
  description: string;
  /** Falso para telas privadas, de acesso ou inexistentes. */
  indexable: boolean;
}

const DEFAULT_DESCRIPTION = `Plataforma de estudos de algoritmos e estruturas de dados: trilha com ${PATTERNS.length} padrões, ${PROBLEMS.length} problemas curados do LeetCode, revisão espaçada, streak e XP.`;

const PUBLIC_PAGES: Record<string, [title: string, description: string]> = {
  '/': ['Algoky · Estude LeetCode com constância', DEFAULT_DESCRIPTION],
  '/comece-aqui': [
    'Comece aqui · Algoky',
    'Nunca resolveu um problema de algoritmos? Entenda o básico antes de entrar na trilha.',
  ],
  '/padroes': [
    'Padrões de algoritmos · Algoky',
    `Os ${PATTERNS.length} padrões por trás dos problemas de entrevista, em ordem de estudo, com explicação, template e problemas.`,
  ],
  '/problemas': [
    'Problemas · Algoky',
    `${PROBLEMS.length} problemas gratuitos do LeetCode, escolhidos e organizados por padrão e dificuldade.`,
  ],
  '/guias': [
    'Guias de estudo · Algoky',
    'Como resolver um problema, montar um plano, revisar e se sair bem na entrevista.',
  ],
  '/quiz': [
    'Quiz: qual é o padrão? · Algoky',
    'Leia enunciados curtos de problemas clássicos e treine reconhecer o padrão que resolve cada um.',
  ],
  '/big-o': [
    'Referência de Big-O · Algoky',
    'Complexidade de tempo e espaço das principais estruturas de dados e algoritmos.',
  ],
};

const PRIVATE_TITLES: Record<string, string> = {
  '/entrar': 'Entrar',
  '/cadastro': 'Criar conta',
  '/app': 'Início',
  '/app/trilha': 'Trilha',
  '/app/problemas': 'Problemas',
  '/app/revisao': 'Revisão',
  '/app/foco': 'Foco',
  '/app/quiz': 'Quiz',
  '/app/plano': 'Plano de estudo',
  '/app/simulado': 'Simulado de entrevista',
  '/app/conquistas': 'Conquistas',
  '/app/configuracoes': 'Configurações',
};

/** Título e descrição de cada rota: usados na aba do navegador e no HTML enviado pelo servidor. */
export function pageMeta(pathname: string): PageMeta {
  const path = pathname.replace(/\/+$/, '') || '/';
  const page = Object.hasOwn(PUBLIC_PAGES, path) ? PUBLIC_PAGES[path] : undefined;
  if (page) return { title: page[0], description: page[1], indexable: true };

  const hidden = (title: string): PageMeta => ({
    title: `${title} · Algoky`,
    description: DEFAULT_DESCRIPTION,
    indexable: false,
  });
  const privateTitle = Object.hasOwn(PRIVATE_TITLES, path) ? PRIVATE_TITLES[path] : undefined;
  if (privateTitle) return hidden(privateTitle);

  const cut = path.lastIndexOf('/');
  const id = path.slice(cut + 1);
  switch (path.slice(0, cut)) {
    case '/padroes': {
      const pattern = PATTERNS_BY_ID.get(id);
      if (!pattern) break;
      return {
        title: `${pattern.name} · Padrões · Algoky`,
        description: `${pattern.tagline} Quando usar, template em Python, TypeScript e Java, armadilhas e problemas para praticar.`,
        indexable: true,
      };
    }
    case '/guias': {
      const guide = GUIDES_BY_SLUG.get(id);
      if (!guide) break;
      return {
        title: `${guide.title} · Guias · Algoky`,
        description: guide.summary,
        indexable: true,
      };
    }
    case '/app/trilha': {
      const pattern = PATTERNS_BY_ID.get(id);
      if (pattern) return hidden(pattern.name);
      break;
    }
    case '/app/problemas': {
      const problem = PROBLEMS_BY_SLUG.get(id);
      if (problem) return hidden(problem.title);
      break;
    }
  }
  return hidden('Página não encontrada');
}

/** Caminhos públicos, na ordem do sitemap. */
export const PUBLIC_PATHS: string[] = [
  ...Object.keys(PUBLIC_PAGES),
  ...PATTERNS.map((p) => `/padroes/${p.id}`),
  ...GUIDES.map((g) => `/guias/${g.slug}`),
];
