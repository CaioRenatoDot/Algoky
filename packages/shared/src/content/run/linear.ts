import type { RunSpec } from '../../runner.ts';

/** Janela, prefixo, pilha, busca binária, intervalos, guloso, bits e matriz. */
export const LINEAR_SPECS: Readonly<Record<string, RunSpec>> = {
  'longest-repeating-character-replacement': {
    fn: 'characterReplacement',
    params: [
      ['s', 'string'],
      ['k', 'int'],
    ],
    returns: 'int',
    statement: [
      '`s` tem só letras maiúsculas. Você pode trocar até `k` letras por qualquer outra. Devolva o tamanho do maior trecho contínuo formado por uma única letra repetida depois das trocas.',
    ],
    cases: [
      { args: ['ABBA', 1], expected: 3 },
      { args: ['BAAABAB', 1], expected: 5 },
      { args: ['ZZZZ', 0], expected: 4 },
      { args: ['ABCDE', 2], expected: 3 },
      { args: ['A', 5], expected: 1 },
    ],
  },
  'permutation-in-string': {
    fn: 'checkInclusion',
    params: [
      ['s1', 'string'],
      ['s2', 'string'],
    ],
    returns: 'bool',
    statement: [
      'Devolva `true` se algum trecho contínuo de `s2` for uma permutação de `s1` (mesmas letras, mesmas quantidades, em qualquer ordem).',
    ],
    cases: [
      { args: ['ab', 'xxbayy'], expected: true },
      { args: ['ab', 'axxb'], expected: false },
      { args: ['abc', 'cbabca'], expected: true },
      { args: ['aab', 'abab'], expected: true },
      { args: ['xyz', 'xy'], expected: false },
    ],
  },
  'minimum-window-substring': {
    fn: 'minWindow',
    params: [
      ['s', 'string'],
      ['t', 'string'],
    ],
    returns: 'string',
    statement: [
      'Devolva o menor trecho contínuo de `s` que contém todas as letras de `t`, contando repetições. Se não existir, devolva a string vazia.',
      'Quando existe, a resposta é única.',
    ],
    cases: [
      { args: ['PQXAYBQCAB', 'ABC'], expected: 'CAB' },
      { args: ['z', 'z'], expected: 'z' },
      { args: ['z', 'zz'], expected: '' },
      { args: ['abcab', 'bb'], expected: 'bcab' },
      { args: ['zzyxz', 'xy'], expected: 'yx' },
    ],
  },
  'find-pivot-index': {
    fn: 'pivotIndex',
    params: [['nums', 'int[]']],
    returns: 'int',
    statement: [
      'O pivô é o índice em que a soma de tudo à esquerda é igual à soma de tudo à direita (sem contar o próprio elemento). Devolva o pivô mais à esquerda, ou -1 se não houver.',
    ],
    cases: [
      { args: [[2, 4, 1, 3, 3]], expected: 2 },
      { args: [[1, 2, 4]], expected: -1 },
      { args: [[5, 1, -1]], expected: 0 },
      { args: [[0]], expected: 0 },
      { args: [[-1, -1, 0, 1, 1, 0]], expected: 5 },
    ],
  },
  'subarray-sum-equals-k': {
    fn: 'subarraySum',
    params: [
      ['nums', 'int[]'],
      ['k', 'int'],
    ],
    returns: 'int',
    statement: [
      'Conte quantos trechos contínuos e não vazios de `nums` somam exatamente `k`. Os números podem ser negativos.',
    ],
    cases: [
      { args: [[1, 2, 1, 2], 3], expected: 3 },
      { args: [[2, 2, 2], 4], expected: 2 },
      { args: [[3, -3, 3], 0], expected: 2 },
      { args: [[0, 0, 0], 0], expected: 6 },
      { args: [[5], 1], expected: 0 },
    ],
  },
  'contiguous-array': {
    fn: 'findMaxLength',
    params: [['nums', 'int[]']],
    returns: 'int',
    statement: [
      '`nums` só tem 0s e 1s. Devolva o tamanho do maior trecho contínuo com a mesma quantidade de 0s e de 1s.',
    ],
    cases: [
      { args: [[0, 1, 1, 0, 1]], expected: 4 },
      { args: [[1, 1, 1]], expected: 0 },
      { args: [[1, 0]], expected: 2 },
      { args: [[0, 0, 1, 0, 0, 0, 1, 1]], expected: 6 },
    ],
  },
  'evaluate-reverse-polish-notation': {
    fn: 'evalRPN',
    params: [['tokens', 'string[]']],
    returns: 'int',
    statement: [
      'Calcule o valor de uma expressão em notação polonesa reversa: cada operador (`+`, `-`, `*`, `/`) vem depois dos seus dois operandos. A divisão é inteira e trunca em direção ao zero.',
    ],
    cases: [
      { args: [['3', '4', '+', '2', '*']], expected: 14 },
      { args: [['10', '3', '/']], expected: 3 },
      { args: [['7', '-2', '/']], expected: -3 },
      { args: [['5', '1', '2', '+', '4', '*', '+', '3', '-']], expected: 14 },
      { args: [['42']], expected: 42 },
    ],
  },
  'largest-rectangle-in-histogram': {
    fn: 'largestRectangleArea',
    params: [['heights', 'int[]']],
    returns: 'int',
    statement: [
      '`heights` são as alturas das barras de um histograma, todas com largura 1. Devolva a área do maior retângulo que cabe inteiro dentro do histograma.',
    ],
    cases: [
      { args: [[3, 1, 6, 5, 2, 4]], expected: 10 },
      { args: [[3, 3, 3]], expected: 9 },
      { args: [[1, 2, 3, 4, 5]], expected: 9 },
      { args: [[0]], expected: 0 },
      { args: [[6, 1, 6]], expected: 6 },
    ],
  },
  'search-a-2d-matrix': {
    fn: 'searchMatrix',
    params: [
      ['matrix', 'int[][]'],
      ['target', 'int'],
    ],
    returns: 'bool',
    statement: [
      'Cada linha de `matrix` é crescente, e o primeiro número de cada linha é maior que o último da anterior. Diga se `target` está na matriz, em O(log(m·n)).',
    ],
    cases: [
      {
        args: [
          [
            [1, 4, 7],
            [10, 13, 16],
            [20, 25, 30],
          ],
          13,
        ],
        expected: true,
      },
      {
        args: [
          [
            [1, 4, 7],
            [10, 13, 16],
            [20, 25, 30],
          ],
          8,
        ],
        expected: false,
      },
      { args: [[[5]], 5], expected: true },
      { args: [[[1, 3]], 4], expected: false },
      { args: [[[1], [3], [5]], 5], expected: true },
    ],
  },
  'koko-eating-bananas': {
    fn: 'minEatingSpeed',
    params: [
      ['piles', 'int[]'],
      ['h', 'int'],
    ],
    returns: 'int',
    statement: [
      'Há montes de bananas em `piles`. A cada hora, você escolhe um monte e come até `k` bananas dele (se tiver menos, come o resto e espera a próxima hora). Devolva o menor `k` que permite comer tudo em até `h` horas.',
    ],
    cases: [
      { args: [[4, 9, 12], 5], expected: 6 },
      { args: [[8, 8, 8], 3], expected: 8 },
      { args: [[8, 8, 8], 6], expected: 4 },
      { args: [[1], 1], expected: 1 },
      { args: [[10, 10], 20], expected: 1 },
    ],
  },
  'find-minimum-in-rotated-sorted-array': {
    fn: 'findMin',
    params: [['nums', 'int[]']],
    returns: 'int',
    statement: [
      '`nums` era crescente e sem repetições, mas foi girado em algum ponto. Devolva o menor elemento em O(log n).',
    ],
    cases: [
      { args: [[4, 5, 6, 1, 2, 3]], expected: 1 },
      { args: [[1, 2, 3]], expected: 1 },
      { args: [[2, 1]], expected: 1 },
      { args: [[7]], expected: 7 },
      { args: [[3, 4, 5, 6, 7, 2]], expected: 2 },
    ],
  },
  'insert-interval': {
    fn: 'insert',
    params: [
      ['intervals', 'int[][]'],
      ['newInterval', 'int[]'],
    ],
    returns: 'int[][]',
    statement: [
      '`intervals` está ordenado pelo início e não tem sobreposições. Insira `newInterval`, juntando o que se sobrepuser, e devolva a lista ainda ordenada e sem sobreposições.',
    ],
    cases: [
      {
        args: [
          [
            [1, 4],
            [7, 9],
          ],
          [3, 6],
        ],
        expected: [
          [1, 6],
          [7, 9],
        ],
      },
      {
        args: [
          [
            [1, 2],
            [4, 5],
            [7, 8],
            [10, 12],
          ],
          [3, 9],
        ],
        expected: [
          [1, 2],
          [3, 9],
          [10, 12],
        ],
      },
      { args: [[], [4, 6]], expected: [[4, 6]] },
      {
        args: [[[5, 7]], [1, 2]],
        expected: [
          [1, 2],
          [5, 7],
        ],
      },
      { args: [[[1, 5]], [2, 3]], expected: [[1, 5]] },
    ],
  },
  'non-overlapping-intervals': {
    fn: 'eraseOverlapIntervals',
    params: [['intervals', 'int[][]']],
    returns: 'int',
    statement: [
      'Devolva o menor número de intervalos a remover para que os restantes não se sobreponham. Intervalos que só se tocam, como `[1,2]` e `[2,3]`, não se sobrepõem.',
    ],
    cases: [
      {
        args: [
          [
            [1, 3],
            [2, 4],
            [3, 5],
          ],
        ],
        expected: 1,
      },
      {
        args: [
          [
            [0, 5],
            [0, 5],
            [1, 2],
          ],
        ],
        expected: 2,
      },
      {
        args: [
          [
            [5, 6],
            [1, 5],
          ],
        ],
        expected: 0,
      },
      {
        args: [
          [
            [1, 10],
            [2, 3],
            [4, 5],
            [6, 7],
          ],
        ],
        expected: 1,
      },
    ],
  },
  'maximum-subarray': {
    fn: 'maxSubArray',
    params: [['nums', 'int[]']],
    returns: 'int',
    statement: ['Devolva a maior soma de um trecho contínuo e não vazio de `nums`.'],
    cases: [
      { args: [[-1, 4, -2, 3, -6, 2]], expected: 5 },
      { args: [[-3, -1, -2]], expected: -1 },
      { args: [[5, -1, 5]], expected: 9 },
      { args: [[7]], expected: 7 },
    ],
  },
  'jump-game': {
    fn: 'canJump',
    params: [['nums', 'int[]']],
    returns: 'bool',
    statement: [
      'Você começa no índice 0 e, em cada índice `i`, pode saltar até `nums[i]` posições para frente. Dá para chegar ao último índice?',
    ],
    cases: [
      { args: [[1, 3, 0, 0, 2]], expected: true },
      { args: [[2, 1, 0, 3]], expected: false },
      { args: [[0]], expected: true },
      { args: [[1, 0, 1]], expected: false },
      { args: [[2, 0, 0]], expected: true },
    ],
  },
  'jump-game-ii': {
    fn: 'jump',
    params: [['nums', 'int[]']],
    returns: 'int',
    statement: [
      'Mesmas regras do Jump Game, e sempre dá para chegar ao fim. Devolva o menor número de saltos até o último índice.',
    ],
    cases: [
      { args: [[1, 3, 1, 1, 1]], expected: 2 },
      { args: [[1, 1, 1, 1]], expected: 3 },
      { args: [[5]], expected: 0 },
      { args: [[4, 1, 1, 1, 1]], expected: 1 },
      { args: [[1, 2, 1, 1, 1]], expected: 3 },
    ],
  },
  'partition-labels': {
    fn: 'partitionLabels',
    params: [['s', 'string']],
    returns: 'List<int>',
    statement: [
      'Divida `s` no maior número possível de partes de modo que cada letra apareça em uma única parte. Devolva os tamanhos das partes, na ordem.',
    ],
    cases: [
      { args: ['abacbdd'], expected: [5, 2] },
      { args: ['abc'], expected: [1, 1, 1] },
      { args: ['abca'], expected: [4] },
      { args: ['aabbccab'], expected: [8] },
      { args: ['xyyxzz'], expected: [4, 2] },
    ],
  },
  'single-number': {
    fn: 'singleNumber',
    params: [['nums', 'int[]']],
    returns: 'int',
    statement: [
      'Todo valor de `nums` aparece exatamente duas vezes, menos um, que aparece uma vez só. Devolva esse valor em O(n) e com espaço extra O(1).',
    ],
    cases: [
      { args: [[6, 3, 8, 3, 8]], expected: 6 },
      { args: [[7]], expected: 7 },
      { args: [[-3, 5, 5]], expected: -3 },
      { args: [[0, 9, 0]], expected: 9 },
    ],
  },
  'number-of-1-bits': {
    fn: 'hammingWeight',
    params: [['n', 'int']],
    returns: 'int',
    statement: ['Devolva quantos bits 1 existem na representação binária do inteiro positivo `n`.'],
    cases: [
      { args: [13], expected: 3 },
      { args: [64], expected: 1 },
      { args: [255], expected: 8 },
      { args: [1], expected: 1 },
      { args: [1073741823], expected: 30 },
    ],
  },
  'counting-bits': {
    fn: 'countBits',
    params: [['n', 'int']],
    returns: 'int[]',
    statement: [
      'Para cada `i` de 0 a `n`, conte os bits 1 de `i`. Devolva as contagens num array de tamanho `n + 1`. Dá para fazer em O(n).',
    ],
    cases: [
      { args: [3], expected: [0, 1, 1, 2] },
      { args: [6], expected: [0, 1, 1, 2, 1, 2, 2] },
      { args: [0], expected: [0] },
      { args: [8], expected: [0, 1, 1, 2, 1, 2, 2, 3, 1] },
    ],
  },
  'missing-number': {
    fn: 'missingNumber',
    params: [['nums', 'int[]']],
    returns: 'int',
    statement: [
      '`nums` tem `n` números distintos de 0 a `n`; exatamente um deles está faltando. Devolva o que falta.',
    ],
    cases: [
      { args: [[2, 0, 3]], expected: 1 },
      { args: [[0]], expected: 1 },
      { args: [[1]], expected: 0 },
      { args: [[6, 4, 2, 3, 5, 7, 0, 1]], expected: 8 },
    ],
  },
  'rotate-image': {
    fn: 'rotate',
    params: [['matrix', 'int[][]']],
    returns: 'void',
    mutates: 0,
    statement: [
      'Gire a matriz quadrada `matrix` 90° no sentido horário **alterando a própria matriz**, sem criar outra. A função não devolve nada.',
    ],
    cases: [
      {
        args: [
          [
            [1, 2],
            [3, 4],
          ],
        ],
        expected: [
          [3, 1],
          [4, 2],
        ],
      },
      {
        args: [
          [
            [2, 4, 6],
            [8, 10, 12],
            [14, 16, 18],
          ],
        ],
        expected: [
          [14, 8, 2],
          [16, 10, 4],
          [18, 12, 6],
        ],
      },
      { args: [[[5]]], expected: [[5]] },
      {
        args: [
          [
            [1, 2, 3, 4],
            [5, 6, 7, 8],
            [9, 10, 11, 12],
            [13, 14, 15, 16],
          ],
        ],
        expected: [
          [13, 9, 5, 1],
          [14, 10, 6, 2],
          [15, 11, 7, 3],
          [16, 12, 8, 4],
        ],
      },
    ],
  },
  'spiral-matrix': {
    fn: 'spiralOrder',
    params: [['matrix', 'int[][]']],
    returns: 'List<int>',
    statement: [
      'Devolva os elementos de `matrix` em espiral: comece no canto superior esquerdo e vá no sentido horário, de fora para dentro.',
    ],
    cases: [
      {
        args: [
          [
            [9, 8, 7],
            [6, 5, 4],
            [3, 2, 1],
          ],
        ],
        expected: [9, 8, 7, 4, 1, 2, 3, 6, 5],
      },
      {
        args: [
          [
            [1, 2, 3, 4],
            [5, 6, 7, 8],
          ],
        ],
        expected: [1, 2, 3, 4, 8, 7, 6, 5],
      },
      {
        args: [
          [
            [1, 2],
            [3, 4],
          ],
        ],
        expected: [1, 2, 4, 3],
      },
      { args: [[[7]]], expected: [7] },
    ],
  },
  'set-matrix-zeroes': {
    fn: 'setZeroes',
    params: [['matrix', 'int[][]']],
    returns: 'void',
    mutates: 0,
    statement: [
      'Se uma célula de `matrix` for 0, zere toda a sua linha e toda a sua coluna. Altere a própria matriz; a função não devolve nada.',
    ],
    cases: [
      {
        args: [
          [
            [2, 2, 2],
            [2, 2, 0],
            [2, 2, 2],
          ],
        ],
        expected: [
          [2, 2, 0],
          [0, 0, 0],
          [2, 2, 0],
        ],
      },
      {
        args: [
          [
            [0, 1, 2],
            [3, 4, 5],
          ],
        ],
        expected: [
          [0, 0, 0],
          [0, 4, 5],
        ],
      },
      {
        args: [
          [
            [1, 2],
            [3, 4],
          ],
        ],
        expected: [
          [1, 2],
          [3, 4],
        ],
      },
      {
        args: [
          [
            [1, 0],
            [0, 1],
          ],
        ],
        expected: [
          [0, 0],
          [0, 0],
        ],
      },
    ],
  },
};
