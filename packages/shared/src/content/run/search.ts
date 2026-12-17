import type { RunSpec } from '../../runner.ts';

/** Backtracking, grafos, ordenação topológica, union-find, trie e DP. */
export const SEARCH_SPECS: Readonly<Record<string, RunSpec>> = {
  subsets: {
    fn: 'subsets',
    params: [['nums', 'int[]']],
    returns: 'List<List<int>>',
    compare: 'unordered-deep',
    statement: [
      'Os números de `nums` são distintos. Devolva todos os subconjuntos possíveis (incluindo o vazio), sem repetir nenhum. A ordem não importa.',
    ],
    cases: [
      { args: [[2, 5, 8]], expected: [[], [2], [5], [8], [2, 5], [2, 8], [5, 8], [2, 5, 8]] },
      { args: [[9]], expected: [[], [9]] },
      { args: [[5, -1]], expected: [[], [5], [-1], [5, -1]] },
      {
        args: [[4, 1, 7, 2]],
        expected: [
          [],
          [4],
          [1],
          [7],
          [2],
          [4, 1],
          [4, 7],
          [4, 2],
          [1, 7],
          [1, 2],
          [7, 2],
          [4, 1, 7],
          [4, 1, 2],
          [4, 7, 2],
          [1, 7, 2],
          [4, 1, 7, 2],
        ],
      },
    ],
  },
  permutations: {
    fn: 'permute',
    params: [['nums', 'int[]']],
    returns: 'List<List<int>>',
    compare: 'unordered',
    statement: [
      'Os números de `nums` são distintos. Devolva todas as permutações, em qualquer ordem (mas cada permutação, claro, na sua própria ordem).',
    ],
    cases: [
      {
        args: [[3, 5, 7]],
        expected: [
          [3, 5, 7],
          [3, 7, 5],
          [5, 3, 7],
          [5, 7, 3],
          [7, 3, 5],
          [7, 5, 3],
        ],
      },
      {
        args: [[8, 6]],
        expected: [
          [8, 6],
          [6, 8],
        ],
      },
      { args: [[9]], expected: [[9]] },
      {
        args: [[-1, 4, 2]],
        expected: [
          [-1, 4, 2],
          [-1, 2, 4],
          [4, -1, 2],
          [4, 2, -1],
          [2, -1, 4],
          [2, 4, -1],
        ],
      },
    ],
  },
  'combination-sum': {
    fn: 'combinationSum',
    params: [
      ['candidates', 'int[]'],
      ['target', 'int'],
    ],
    returns: 'List<List<int>>',
    compare: 'unordered-deep',
    statement: [
      '`candidates` tem inteiros positivos distintos. Devolva todas as combinações que somam `target`, podendo usar cada número quantas vezes quiser. Duas combinações são iguais se usam os mesmos números nas mesmas quantidades. A ordem não importa.',
    ],
    cases: [
      { args: [[3, 4, 7], 7], expected: [[3, 4], [7]] },
      {
        args: [[2, 3, 4], 8],
        expected: [
          [2, 2, 2, 2],
          [2, 2, 4],
          [2, 3, 3],
          [4, 4],
        ],
      },
      { args: [[3], 2], expected: [] },
      { args: [[4, 5], 9], expected: [[4, 5]] },
      {
        args: [[1, 2], 3],
        expected: [
          [1, 1, 1],
          [1, 2],
        ],
      },
    ],
  },
  'generate-parentheses': {
    fn: 'generateParenthesis',
    params: [['n', 'int']],
    returns: 'List<string>',
    compare: 'unordered',
    statement: [
      'Devolva todas as sequências bem formadas com `n` pares de parênteses, em qualquer ordem.',
    ],
    cases: [
      { args: [1], expected: ['()'] },
      { args: [2], expected: ['(())', '()()'] },
      { args: [3], expected: ['((()))', '(()())', '(())()', '()(())', '()()()'] },
      {
        args: [4],
        expected: [
          '(((())))',
          '((()()))',
          '((())())',
          '((()))()',
          '(()(()))',
          '(()()())',
          '(()())()',
          '(())(())',
          '(())()()',
          '()((()))',
          '()(()())',
          '()(())()',
          '()()(())',
          '()()()()',
        ],
      },
    ],
  },
  'letter-combinations-of-a-phone-number': {
    fn: 'letterCombinations',
    params: [['digits', 'string']],
    returns: 'List<string>',
    compare: 'unordered',
    statement: [
      'No teclado do telefone, 2 = abc, 3 = def, 4 = ghi, 5 = jkl, 6 = mno, 7 = pqrs, 8 = tuv e 9 = wxyz. `digits` só tem dígitos de 2 a 9. Devolva todas as palavras que esses dígitos podem formar, em qualquer ordem; para `digits` vazio, devolva a lista vazia.',
    ],
    cases: [
      { args: ['35'], expected: ['dj', 'dk', 'dl', 'ej', 'ek', 'el', 'fj', 'fk', 'fl'] },
      { args: [''], expected: [] },
      { args: ['7'], expected: ['p', 'q', 'r', 's'] },
      {
        args: ['92'],
        expected: ['wa', 'wb', 'wc', 'xa', 'xb', 'xc', 'ya', 'yb', 'yc', 'za', 'zb', 'zc'],
      },
    ],
  },
  'word-search': {
    fn: 'exist',
    params: [
      ['board', 'char[][]'],
      ['word', 'string'],
    ],
    returns: 'bool',
    statement: [
      'Diga se `word` pode ser formada no tabuleiro `board` andando entre células vizinhas na horizontal ou na vertical, sem usar a mesma célula duas vezes.',
    ],
    cases: [
      {
        args: [
          [
            ['C', 'A', 'T'],
            ['X', 'R', 'S'],
            ['D', 'O', 'G'],
          ],
          'CARS',
        ],
        expected: true,
      },
      {
        args: [
          [
            ['C', 'A', 'T'],
            ['X', 'R', 'S'],
            ['D', 'O', 'G'],
          ],
          'CATS',
        ],
        expected: true,
      },
      {
        args: [
          [
            ['C', 'A', 'T'],
            ['X', 'R', 'S'],
            ['D', 'O', 'G'],
          ],
          'DOGT',
        ],
        expected: false,
      },
      {
        args: [
          [
            ['A', 'B'],
            ['C', 'D'],
          ],
          'ABA',
        ],
        expected: false,
      },
      { args: [[['A']], 'A'], expected: true },
    ],
  },
  'flood-fill': {
    fn: 'floodFill',
    params: [
      ['image', 'int[][]'],
      ['sr', 'int'],
      ['sc', 'int'],
      ['color', 'int'],
    ],
    returns: 'int[][]',
    statement: [
      'Começando no pixel `image[sr][sc]`, pinte com `color` ele e todos os pixels da mesma cor original ligados a ele na horizontal ou na vertical (como o balde de tinta de um editor de imagem). Devolva a imagem.',
    ],
    cases: [
      {
        args: [
          [
            [1, 1, 0],
            [1, 0, 1],
            [1, 1, 1],
          ],
          0,
          0,
          2,
        ],
        expected: [
          [2, 2, 0],
          [2, 0, 2],
          [2, 2, 2],
        ],
      },
      {
        args: [
          [
            [0, 0],
            [0, 0],
          ],
          1,
          1,
          0,
        ],
        expected: [
          [0, 0],
          [0, 0],
        ],
      },
      {
        args: [
          [
            [3, 1, 3],
            [1, 3, 1],
          ],
          0,
          0,
          5,
        ],
        expected: [
          [5, 1, 3],
          [1, 3, 1],
        ],
      },
      { args: [[[7]], 0, 0, 4], expected: [[4]] },
    ],
  },
  'number-of-islands': {
    fn: 'numIslands',
    params: [['grid', 'char[][]']],
    returns: 'int',
    statement: [
      'No mapa `grid`, `"1"` é terra e `"0"` é água. Uma ilha é um grupo de terras ligadas na horizontal ou na vertical. Conte as ilhas.',
    ],
    cases: [
      {
        args: [
          [
            ['1', '1', '0', '0'],
            ['1', '0', '0', '1'],
            ['0', '0', '1', '1'],
          ],
        ],
        expected: 2,
      },
      {
        args: [
          [
            ['1', '0', '1'],
            ['0', '1', '0'],
            ['1', '0', '1'],
          ],
        ],
        expected: 5,
      },
      { args: [[['0', '0']]], expected: 0 },
      {
        args: [
          [
            ['1', '1', '1'],
            ['1', '0', '1'],
            ['1', '1', '1'],
          ],
        ],
        expected: 1,
      },
    ],
  },
  'rotting-oranges': {
    fn: 'orangesRotting',
    params: [['grid', 'int[][]']],
    returns: 'int',
    statement: [
      'Em `grid`, 0 é vazio, 1 é laranja fresca e 2 é laranja podre. A cada minuto, toda laranja fresca vizinha (horizontal ou vertical) de uma podre apodrece. Devolva quantos minutos até não sobrar nenhuma fresca, ou -1 se isso nunca acontecer.',
    ],
    cases: [
      {
        args: [
          [
            [2, 1, 0],
            [0, 1, 1],
            [1, 1, 0],
          ],
        ],
        expected: 4,
      },
      {
        args: [
          [
            [1, 0, 2],
            [0, 1, 1],
          ],
        ],
        expected: -1,
      },
      { args: [[[2, 0, 0]]], expected: 0 },
      { args: [[[2, 1, 1, 1, 2]]], expected: 2 },
    ],
  },
  'course-schedule': {
    fn: 'canFinish',
    params: [
      ['numCourses', 'int'],
      ['prerequisites', 'int[][]'],
    ],
    returns: 'bool',
    statement: [
      'Há `numCourses` cursos, de 0 a `numCourses - 1`. Cada `[a, b]` em `prerequisites` diz que é preciso fazer `b` antes de `a`. Dá para concluir todos os cursos?',
    ],
    cases: [
      {
        args: [
          3,
          [
            [2, 0],
            [1, 2],
          ],
        ],
        expected: true,
      },
      {
        args: [
          3,
          [
            [1, 2],
            [2, 1],
          ],
        ],
        expected: false,
      },
      {
        args: [
          4,
          [
            [1, 0],
            [2, 1],
            [3, 2],
          ],
        ],
        expected: true,
      },
      {
        args: [
          3,
          [
            [0, 1],
            [1, 2],
            [2, 0],
          ],
        ],
        expected: false,
      },
      { args: [3, []], expected: true },
    ],
  },
  'course-schedule-ii': {
    fn: 'findOrder',
    params: [
      ['numCourses', 'int'],
      ['prerequisites', 'int[][]'],
    ],
    returns: 'int[]',
    compare: 'topo-order',
    statement: [
      'Mesmas regras do Course Schedule. Devolva uma ordem em que dá para fazer todos os cursos (qualquer ordem válida serve), ou uma lista vazia se for impossível.',
    ],
    cases: [
      { args: [3, [[2, 1]]], expected: [0, 1, 2] },
      {
        args: [
          5,
          [
            [1, 0],
            [2, 0],
            [4, 1],
            [4, 2],
            [3, 4],
          ],
        ],
        expected: [0, 1, 2, 4, 3],
      },
      { args: [2, []], expected: [0, 1] },
      {
        args: [
          2,
          [
            [0, 1],
            [1, 0],
          ],
        ],
        expected: [],
      },
      { args: [3, [[0, 2]]], expected: [1, 2, 0] },
    ],
  },
  'find-if-path-exists-in-graph': {
    fn: 'validPath',
    params: [
      ['n', 'int'],
      ['edges', 'int[][]'],
      ['source', 'int'],
      ['destination', 'int'],
    ],
    returns: 'bool',
    statement: [
      'O grafo tem `n` vértices, de 0 a `n - 1`, e as arestas (sem direção) em `edges`. Diga se existe um caminho de `source` até `destination`.',
    ],
    cases: [
      {
        args: [
          4,
          [
            [0, 1],
            [1, 2],
            [2, 3],
          ],
          0,
          3,
        ],
        expected: true,
      },
      {
        args: [
          5,
          [
            [0, 1],
            [2, 3],
            [3, 4],
          ],
          1,
          4,
        ],
        expected: false,
      },
      { args: [1, [], 0, 0], expected: true },
      {
        args: [
          4,
          [
            [0, 1],
            [2, 3],
            [1, 2],
          ],
          3,
          0,
        ],
        expected: true,
      },
    ],
  },
  'number-of-provinces': {
    fn: 'findCircleNum',
    params: [['isConnected', 'int[][]']],
    returns: 'int',
    statement: [
      'Há `n` cidades. `isConnected[i][j] = 1` se as cidades `i` e `j` têm uma estrada direta. Uma província é um grupo de cidades ligadas, direta ou indiretamente, e separado do resto. Conte as províncias.',
    ],
    cases: [
      {
        args: [
          [
            [1, 0, 1],
            [0, 1, 0],
            [1, 0, 1],
          ],
        ],
        expected: 2,
      },
      {
        args: [
          [
            [1, 0, 0, 0],
            [0, 1, 0, 0],
            [0, 0, 1, 0],
            [0, 0, 0, 1],
          ],
        ],
        expected: 4,
      },
      {
        args: [
          [
            [1, 0, 0, 1],
            [0, 1, 1, 0],
            [0, 1, 1, 1],
            [1, 0, 1, 1],
          ],
        ],
        expected: 1,
      },
      { args: [[[1]]], expected: 1 },
    ],
  },
  'redundant-connection': {
    fn: 'findRedundantConnection',
    params: [['edges', 'int[][]']],
    returns: 'int[]',
    statement: [
      'Uma árvore com `n` vértices (de 1 a `n`) ganhou uma aresta a mais, e as `n` arestas estão em `edges`. Devolva uma aresta cuja remoção volta a deixar uma árvore; se houver várias, a que aparece por último em `edges`.',
    ],
    cases: [
      {
        args: [
          [
            [1, 3],
            [2, 3],
            [1, 2],
          ],
        ],
        expected: [1, 2],
      },
      {
        args: [
          [
            [1, 2],
            [2, 4],
            [4, 5],
            [1, 5],
            [3, 5],
          ],
        ],
        expected: [1, 5],
      },
      {
        args: [
          [
            [1, 2],
            [2, 3],
            [3, 1],
            [3, 4],
          ],
        ],
        expected: [3, 1],
      },
      {
        args: [
          [
            [2, 3],
            [1, 2],
            [1, 3],
          ],
        ],
        expected: [1, 3],
      },
    ],
  },
  'word-search-ii': {
    fn: 'findWords',
    params: [
      ['board', 'char[][]'],
      ['words', 'string[]'],
    ],
    returns: 'List<string>',
    compare: 'unordered',
    statement: [
      'Devolva, em qualquer ordem, as palavras de `words` que podem ser formadas no tabuleiro andando entre células vizinhas (horizontal ou vertical), sem repetir célula dentro da mesma palavra.',
    ],
    cases: [
      {
        args: [
          [
            ['C', 'A', 'T'],
            ['X', 'R', 'S'],
            ['D', 'O', 'G'],
          ],
          ['CAT', 'CARS', 'DOGT', 'ROD', 'CART', 'STAR'],
        ],
        expected: ['CAT', 'CARS', 'ROD', 'STAR'],
      },
      {
        args: [
          [
            ['A', 'B'],
            ['C', 'D'],
          ],
          ['ABDC', 'ABCD', 'ACDB'],
        ],
        expected: ['ABDC', 'ACDB'],
      },
      { args: [[['A']], ['A', 'AA']], expected: ['A'] },
      { args: [[['X', 'Y']], ['Z']], expected: [] },
    ],
  },
  'min-cost-climbing-stairs': {
    fn: 'minCostClimbingStairs',
    params: [['cost', 'int[]']],
    returns: 'int',
    statement: [
      'Pisar no degrau `i` custa `cost[i]`. Você começa no degrau 0 ou no 1 e, de cada degrau, sobe 1 ou 2. Devolva o menor custo para passar do último degrau (chegar ao topo, além do fim do array).',
    ],
    cases: [
      { args: [[5, 10, 20]], expected: 10 },
      { args: [[2, 50, 2, 2, 2, 50, 2, 2, 50, 2]], expected: 12 },
      { args: [[0, 0]], expected: 0 },
      { args: [[5, 1, 5, 1]], expected: 2 },
    ],
  },
  'house-robber': {
    fn: 'rob',
    params: [['nums', 'int[]']],
    returns: 'int',
    statement: [
      'Cada casa da rua guarda `nums[i]`. Você não pode pegar de duas casas vizinhas. Devolva o maior valor que dá para juntar.',
    ],
    cases: [
      { args: [[4, 1, 2, 7]], expected: 11 },
      { args: [[3, 8, 6, 2, 5]], expected: 14 },
      { args: [[5]], expected: 5 },
      { args: [[2, 1, 1, 2]], expected: 4 },
    ],
  },
  'coin-change': {
    fn: 'coinChange',
    params: [
      ['coins', 'int[]'],
      ['amount', 'int'],
    ],
    returns: 'int',
    statement: [
      'Com moedas dos valores em `coins` (quantas quiser de cada), devolva o menor número de moedas que soma exatamente `amount`, ou -1 se não der.',
    ],
    cases: [
      { args: [[1, 4, 6], 13], expected: 3 },
      { args: [[3], 7], expected: -1 },
      { args: [[2], 0], expected: 0 },
      { args: [[1, 3, 4], 6], expected: 2 },
      { args: [[5, 7], 24], expected: 4 },
    ],
  },
  'word-break': {
    fn: 'wordBreak',
    params: [
      ['s', 'string'],
      ['wordDict', 'List<string>'],
    ],
    returns: 'bool',
    statement: [
      'Diga se `s` pode ser cortada em pedaços que são todos palavras de `wordDict`. Cada palavra pode ser usada mais de uma vez.',
    ],
    cases: [
      { args: ['bolachamaria', ['maria', 'bolacha']], expected: true },
      { args: ['abab', ['ab']], expected: true },
      { args: ['gatosapato', ['gato', 'sapo', 'pat', 'sa']], expected: false },
      { args: ['aaab', ['a', 'aa']], expected: false },
      { args: ['pedepano', ['pe', 'pan', 'depa', 'no']], expected: true },
    ],
  },
  'longest-increasing-subsequence': {
    fn: 'lengthOfLIS',
    params: [['nums', 'int[]']],
    returns: 'int',
    statement: [
      'Devolva o tamanho da maior subsequência estritamente crescente de `nums` (os elementos não precisam ser vizinhos, mas mantêm a ordem original).',
    ],
    cases: [
      { args: [[8, 3, 9, 4, 6, 1, 12]], expected: 4 },
      { args: [[2, 0, 3, 1, 4, 2, 5]], expected: 4 },
      { args: [[4, 4, 4]], expected: 1 },
      { args: [[5, 4, 3, 2, 1]], expected: 1 },
      { args: [[1, 5, 2, 6, 3, 7]], expected: 4 },
    ],
  },
  'unique-paths': {
    fn: 'uniquePaths',
    params: [
      ['m', 'int'],
      ['n', 'int'],
    ],
    returns: 'int',
    statement: [
      'Um robô está no canto superior esquerdo de uma grade `m × n` e só anda para a direita ou para baixo. De quantas formas diferentes ele chega ao canto inferior direito?',
    ],
    cases: [
      { args: [4, 5], expected: 35 },
      { args: [2, 3], expected: 3 },
      { args: [1, 1], expected: 1 },
      { args: [10, 10], expected: 48620 },
    ],
  },
  'minimum-path-sum': {
    fn: 'minPathSum',
    params: [['grid', 'int[][]']],
    returns: 'int',
    statement: [
      'Andando só para a direita ou para baixo, vá do canto superior esquerdo de `grid` ao inferior direito somando os valores das células pelas quais passa (incluindo as pontas). Devolva a menor soma possível.',
    ],
    cases: [
      {
        args: [
          [
            [2, 4, 1],
            [1, 7, 1],
            [5, 1, 2],
          ],
        ],
        expected: 10,
      },
      {
        args: [
          [
            [3, 2, 1],
            [6, 5, 4],
          ],
        ],
        expected: 10,
      },
      { args: [[[9]]], expected: 9 },
      { args: [[[1], [2], [3]]], expected: 6 },
    ],
  },
  'longest-common-subsequence': {
    fn: 'longestCommonSubsequence',
    params: [
      ['text1', 'string'],
      ['text2', 'string'],
    ],
    returns: 'int',
    statement: [
      'Devolva o tamanho da maior subsequência comum a `text1` e `text2`: letras que aparecem nas duas na mesma ordem, não necessariamente vizinhas.',
    ],
    cases: [
      { args: ['algoritmo', 'logaritmo'], expected: 7 },
      { args: ['xyz', 'abc'], expected: 0 },
      { args: ['banana', 'atana'], expected: 4 },
      { args: ['x', 'x'], expected: 1 },
    ],
  },
  'edit-distance': {
    fn: 'minDistance',
    params: [
      ['word1', 'string'],
      ['word2', 'string'],
    ],
    returns: 'int',
    statement: [
      'Com as operações inserir, apagar ou trocar uma letra, devolva o menor número de operações que transforma `word1` em `word2`.',
    ],
    cases: [
      { args: ['gato', 'rato'], expected: 1 },
      { args: ['kitten', 'sitting'], expected: 3 },
      { args: ['', 'abc'], expected: 3 },
      { args: ['casa', 'casa'], expected: 0 },
      { args: ['sabado', 'sapato'], expected: 2 },
    ],
  },
};
