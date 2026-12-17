import type { RunSpec } from '../../runner.ts';

const TREE_NOTE =
  'Nos exemplos, a árvore aparece por nível, da esquerda para a direita, com `null` onde falta um filho.';
const LIST_NOTE = 'Nos exemplos, a lista aparece como array, do início ao fim.';

/** Listas ligadas, árvores e heaps. */
export const STRUCTURE_SPECS: Readonly<Record<string, RunSpec>> = {
  'reverse-linked-list': {
    fn: 'reverseList',
    params: [['head', 'ListNode']],
    returns: 'ListNode',
    statement: ['Inverta a lista ligada que começa em `head` e devolva a nova cabeça.', LIST_NOTE],
    cases: [
      { args: [[1, 2, 3, 4]], expected: [4, 3, 2, 1] },
      { args: [[7, 8]], expected: [8, 7] },
      { args: [[]], expected: [] },
      { args: [[5]], expected: [5] },
    ],
  },
  'merge-two-sorted-lists': {
    fn: 'mergeTwoLists',
    params: [
      ['list1', 'ListNode'],
      ['list2', 'ListNode'],
    ],
    returns: 'ListNode',
    statement: [
      'As listas `list1` e `list2` estão em ordem crescente. Junte as duas numa única lista crescente, reaproveitando os nós, e devolva a cabeça.',
      LIST_NOTE,
    ],
    cases: [
      {
        args: [
          [1, 3, 5],
          [2, 4, 6],
        ],
        expected: [1, 2, 3, 4, 5, 6],
      },
      { args: [[], [0, 2]], expected: [0, 2] },
      { args: [[], []], expected: [] },
      {
        args: [
          [1, 1, 4],
          [1, 3],
        ],
        expected: [1, 1, 1, 3, 4],
      },
      { args: [[9], [-1, 0]], expected: [-1, 0, 9] },
    ],
  },
  'reorder-list': {
    fn: 'reorderList',
    params: [['head', 'ListNode']],
    returns: 'void',
    mutates: 0,
    statement: [
      'Reorganize a lista `L0 → L1 → … → Ln` para ficar `L0 → Ln → L1 → Ln-1 → L2 → …`, alternando um nó do começo e um do fim. Mude só os ponteiros, não os valores; a função não devolve nada.',
      LIST_NOTE,
    ],
    cases: [
      { args: [[5, 6, 7, 8]], expected: [5, 8, 6, 7] },
      { args: [[2, 4, 6, 8, 10]], expected: [2, 10, 4, 8, 6] },
      { args: [[1]], expected: [1] },
      { args: [[1, 2]], expected: [1, 2] },
      { args: [[10, 20, 30, 40, 50, 60]], expected: [10, 60, 20, 50, 30, 40] },
    ],
  },
  'remove-nth-node-from-end-of-list': {
    fn: 'removeNthFromEnd',
    params: [
      ['head', 'ListNode'],
      ['n', 'int'],
    ],
    returns: 'ListNode',
    statement: [
      'Remova o `n`-ésimo nó contando do fim (o último é o 1º) e devolva a cabeça da lista. `n` é sempre válido. Dá para fazer numa passada só.',
      LIST_NOTE,
    ],
    cases: [
      { args: [[3, 6, 9, 12, 15], 2], expected: [3, 6, 9, 15] },
      { args: [[8], 1], expected: [] },
      { args: [[7, 9], 2], expected: [9] },
      { args: [[7, 9], 1], expected: [7] },
      { args: [[4, 5, 6], 3], expected: [5, 6] },
    ],
  },
  'invert-binary-tree': {
    fn: 'invertTree',
    params: [['root', 'TreeNode']],
    returns: 'TreeNode',
    statement: [
      'Espelhe a árvore binária: em todo nó, troque o filho esquerdo com o direito. Devolva a raiz.',
      TREE_NOTE,
    ],
    cases: [
      { args: [[5, 3, 8, 1, 4, 7, 9]], expected: [5, 8, 3, 9, 7, 4, 1] },
      { args: [[1, 2]], expected: [1, null, 2] },
      { args: [[]], expected: [] },
      { args: [[5, null, 8, 7]], expected: [5, 8, null, null, 7] },
    ],
  },
  'maximum-depth-of-binary-tree': {
    fn: 'maxDepth',
    params: [['root', 'TreeNode']],
    returns: 'int',
    statement: [
      'Devolva a profundidade máxima da árvore: o número de nós no caminho mais longo da raiz até uma folha.',
      TREE_NOTE,
    ],
    cases: [
      { args: [[6, 2, 9, null, null, 7, 11]], expected: 3 },
      { args: [[1, null, 2, null, 3]], expected: 3 },
      { args: [[]], expected: 0 },
      { args: [[8]], expected: 1 },
    ],
  },
  'same-tree': {
    fn: 'isSameTree',
    params: [
      ['p', 'TreeNode'],
      ['q', 'TreeNode'],
    ],
    returns: 'bool',
    statement: [
      'Duas árvores são iguais se têm a mesma forma e os mesmos valores nos mesmos lugares. Diga se `p` e `q` são iguais.',
      TREE_NOTE,
    ],
    cases: [
      {
        args: [
          [4, 5, 6],
          [4, 5, 6],
        ],
        expected: true,
      },
      {
        args: [
          [4, 5],
          [4, null, 5],
        ],
        expected: false,
      },
      {
        args: [
          [4, 5, 6],
          [4, 6, 5],
        ],
        expected: false,
      },
      { args: [[], []], expected: true },
      { args: [[4, 5], []], expected: false },
    ],
  },
  'diameter-of-binary-tree': {
    fn: 'diameterOfBinaryTree',
    params: [['root', 'TreeNode']],
    returns: 'int',
    statement: [
      'O diâmetro é o número de arestas do caminho mais longo entre dois nós quaisquer da árvore (o caminho não precisa passar pela raiz). Devolva o diâmetro.',
      TREE_NOTE,
    ],
    cases: [
      { args: [[6, 3, 8, 1, 4]], expected: 3 },
      { args: [[6, 3]], expected: 1 },
      { args: [[1]], expected: 0 },
      { args: [[1, 2, null, 3, 4, 5, null, null, 6, 7, null, null, 8]], expected: 6 },
    ],
  },
  'validate-binary-search-tree': {
    fn: 'isValidBST',
    params: [['root', 'TreeNode']],
    returns: 'bool',
    statement: [
      'Diga se a árvore é uma árvore binária de busca válida: em todo nó, todos os valores da subárvore esquerda são menores, e todos os da direita são maiores, que o valor do nó.',
      TREE_NOTE,
    ],
    cases: [
      { args: [[5, 3, 8]], expected: true },
      { args: [[6, 2, 9, null, null, 4, 10]], expected: false },
      { args: [[5, 4, 6, null, null, 3, 7]], expected: false },
      { args: [[2, 2, 2]], expected: false },
      { args: [[8, 4, 12, 2, 6, 10, 14]], expected: true },
    ],
  },
  'kth-smallest-element-in-a-bst': {
    fn: 'kthSmallest',
    params: [
      ['root', 'TreeNode'],
      ['k', 'int'],
    ],
    returns: 'int',
    statement: [
      '`root` é uma árvore binária de busca. Devolva o `k`-ésimo menor valor (contando a partir de 1).',
      TREE_NOTE,
    ],
    cases: [
      { args: [[4, 2, 6, null, 3], 2], expected: 3 },
      { args: [[7, 4, 9, 3, 5, null, null, 2], 4], expected: 5 },
      { args: [[8, 4, 12, 2, 6, 10, 14], 7], expected: 14 },
      { args: [[1], 1], expected: 1 },
    ],
  },
  'binary-tree-maximum-path-sum': {
    fn: 'maxPathSum',
    params: [['root', 'TreeNode']],
    returns: 'int',
    statement: [
      'Um caminho liga nós vizinhos, passa por cada nó no máximo uma vez e tem pelo menos um nó; não precisa passar pela raiz. Devolva a maior soma de valores de um caminho.',
      TREE_NOTE,
    ],
    cases: [
      { args: [[2, 4, 5]], expected: 11 },
      { args: [[-8, 6, 12, null, null, 3, -1]], expected: 15 },
      { args: [[-3]], expected: -3 },
      { args: [[2, -1]], expected: 2 },
      { args: [[5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1]], expected: 48 },
    ],
  },
  'binary-tree-level-order-traversal': {
    fn: 'levelOrder',
    params: [['root', 'TreeNode']],
    returns: 'List<List<int>>',
    statement: [
      'Devolva os valores da árvore nível por nível: uma lista por nível, cada uma da esquerda para a direita.',
      TREE_NOTE,
    ],
    cases: [
      { args: [[6, 2, 9, null, null, 7, 11]], expected: [[6], [2, 9], [7, 11]] },
      { args: [[4]], expected: [[4]] },
      { args: [[]], expected: [] },
      { args: [[1, 2, null, 3, null, 4]], expected: [[1], [2], [3], [4]] },
    ],
  },
  'binary-tree-right-side-view': {
    fn: 'rightSideView',
    params: [['root', 'TreeNode']],
    returns: 'List<int>',
    statement: [
      'Imagine-se à direita da árvore, olhando para ela. Devolva os valores que você enxerga, de cima para baixo (o nó mais à direita de cada nível).',
      TREE_NOTE,
    ],
    cases: [
      { args: [[7, 3, 9, null, 4, null, 6]], expected: [7, 9, 6] },
      { args: [[7, 3, 9, 2]], expected: [7, 9, 2] },
      { args: [[2, null, 5]], expected: [2, 5] },
      { args: [[]], expected: [] },
    ],
  },
  'last-stone-weight': {
    fn: 'lastStoneWeight',
    params: [['stones', 'int[]']],
    returns: 'int',
    statement: [
      'A cada rodada, pegue as duas pedras mais pesadas, `x ≤ y`, e bata uma na outra: se `x == y`, as duas somem; senão sobra uma pedra de peso `y - x`. Repita até restar no máximo uma pedra e devolva o peso dela (ou 0, se não sobrar nenhuma).',
    ],
    cases: [
      { args: [[3, 8, 5, 2, 9]], expected: 1 },
      { args: [[6]], expected: 6 },
      { args: [[3, 3]], expected: 0 },
      { args: [[10, 4, 2]], expected: 4 },
    ],
  },
  'k-closest-points-to-origin': {
    fn: 'kClosest',
    params: [
      ['points', 'int[][]'],
      ['k', 'int'],
    ],
    returns: 'int[][]',
    compare: 'unordered',
    statement: [
      'Cada item de `points` é um ponto `[x, y]`. Devolva os `k` pontos mais próximos da origem (distância euclidiana), em qualquer ordem. A resposta é única.',
    ],
    cases: [
      {
        args: [
          [
            [2, 3],
            [-1, 1],
          ],
          1,
        ],
        expected: [[-1, 1]],
      },
      {
        args: [
          [
            [4, 4],
            [6, -1],
            [-3, 4],
          ],
          2,
        ],
        expected: [
          [4, 4],
          [-3, 4],
        ],
      },
      {
        args: [
          [
            [0, 1],
            [1, 0],
            [5, 5],
          ],
          2,
        ],
        expected: [
          [0, 1],
          [1, 0],
        ],
      },
      { args: [[[2, 2]], 1], expected: [[2, 2]] },
    ],
  },
  'kth-largest-element-in-an-array': {
    fn: 'findKthLargest',
    params: [
      ['nums', 'int[]'],
      ['k', 'int'],
    ],
    returns: 'int',
    statement: [
      'Devolva o `k`-ésimo maior elemento de `nums` na ordem decrescente (repetidos contam separadamente). Tente sem ordenar o array inteiro.',
    ],
    cases: [
      { args: [[8, 1, 6, 3, 9, 2], 3], expected: 6 },
      { args: [[4, 1, 4, 2, 4, 3, 5], 3], expected: 4 },
      { args: [[7], 1], expected: 7 },
      { args: [[-1, -5, -3], 3], expected: -5 },
    ],
  },
};
