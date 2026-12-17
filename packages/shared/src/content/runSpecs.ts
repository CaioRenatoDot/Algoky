import type { RunSpec } from '../runner.ts';
import { LINEAR_SPECS } from './run/linear.ts';
import { SEARCH_SPECS } from './run/search.ts';
import { STRUCTURE_SPECS } from './run/structures.ts';

/**
 * Problemas que rodam no navegador. Enunciados e casos de teste são próprios
 * (escritos para o Algoky, não copiados do LeetCode); as assinaturas seguem o
 * LeetCode para o código poder ser colado lá. Os casos são conferidos contra
 * soluções de referência nos testes.
 */
export const RUN_SPECS: Readonly<Record<string, RunSpec>> = {
  'two-sum': {
    fn: 'twoSum',
    params: [
      ['nums', 'int[]'],
      ['target', 'int'],
    ],
    returns: 'int[]',
    compare: 'unordered',
    statement: [
      'Dado um array de inteiros `nums` e um inteiro `target`, devolva os índices de dois elementos diferentes cuja soma é `target`.',
      'Sempre existe exatamente uma resposta. Os índices podem vir em qualquer ordem.',
    ],
    cases: [
      { args: [[3, 9, 4, 11], 13], expected: [1, 2] },
      { args: [[5, 5], 10], expected: [0, 1] },
      { args: [[-4, 8, 2, 7], 3], expected: [0, 3] },
      { args: [[1, 6, 0, 3, 0], 0], expected: [2, 4] },
      { args: [[10, -2, 7, 15, 3], 18], expected: [3, 4] },
      { args: [[2, 4, 6, 8, 10, 12], 22], expected: [4, 5] },
    ],
  },
  'contains-duplicate': {
    fn: 'containsDuplicate',
    params: [['nums', 'int[]']],
    returns: 'bool',
    statement: [
      'Devolva `true` se algum valor aparece pelo menos duas vezes em `nums`, e `false` se todos são distintos.',
    ],
    cases: [
      { args: [[4, 1, 7, 1]], expected: true },
      { args: [[9, 3, 5, 2]], expected: false },
      { args: [[0]], expected: false },
      { args: [[-1, -1]], expected: true },
      { args: [[8, 6, 4, 2, 0, 1, 3, 5, 7, 8]], expected: true },
    ],
  },
  'valid-anagram': {
    fn: 'isAnagram',
    params: [
      ['s', 'string'],
      ['t', 'string'],
    ],
    returns: 'bool',
    statement: [
      'Devolva `true` se `t` usa exatamente as mesmas letras de `s`, nas mesmas quantidades (um anagrama), e `false` caso contrário.',
      'As strings têm só letras minúsculas.',
    ],
    cases: [
      { args: ['listen', 'silent'], expected: true },
      { args: ['carro', 'corra'], expected: true },
      { args: ['bola', 'bolo'], expected: false },
      { args: ['aab', 'ab'], expected: false },
      { args: ['a', 'a'], expected: true },
      { args: ['abc', 'abd'], expected: false },
    ],
  },
  'group-anagrams': {
    fn: 'groupAnagrams',
    params: [['strs', 'string[]']],
    returns: 'List<List<string>>',
    compare: 'unordered-deep',
    statement: [
      'Agrupe as palavras de `strs` que são anagramas umas das outras. Cada grupo é uma lista; grupos e palavras podem vir em qualquer ordem.',
    ],
    cases: [
      {
        args: [['ovo', 'amor', 'roma', 'voo', 'mora', 'sol']],
        expected: [['ovo', 'voo'], ['amor', 'roma', 'mora'], ['sol']],
      },
      { args: [['']], expected: [['']] },
      { args: [['x']], expected: [['x']] },
      { args: [['ab', 'ba', 'abc', 'cab', 'b']], expected: [['ab', 'ba'], ['abc', 'cab'], ['b']] },
    ],
  },
  'top-k-frequent-elements': {
    fn: 'topKFrequent',
    params: [
      ['nums', 'int[]'],
      ['k', 'int'],
    ],
    returns: 'int[]',
    compare: 'unordered',
    statement: [
      'Devolva os `k` valores que mais aparecem em `nums`, em qualquer ordem.',
      'A resposta é única: não há empate na fronteira dos k mais frequentes.',
    ],
    cases: [
      { args: [[4, 4, 4, 2, 2, 9], 2], expected: [4, 2] },
      { args: [[7], 1], expected: [7] },
      { args: [[5, 3, 5, 3, 5, 1, 3, 5], 1], expected: [5] },
      { args: [[-1, -1, 2, 2, 2, 3, 0, 0, 0, 0], 3], expected: [0, 2, -1] },
    ],
  },
  'product-of-array-except-self': {
    fn: 'productExceptSelf',
    params: [['nums', 'int[]']],
    returns: 'int[]',
    statement: [
      'Devolva um array em que a posição `i` é o produto de todos os elementos de `nums` exceto `nums[i]`.',
      'Resolva em O(n) e sem usar divisão.',
    ],
    cases: [
      { args: [[2, 3, 4, 5]], expected: [60, 40, 30, 24] },
      { args: [[1, 0, 3]], expected: [0, 3, 0] },
      { args: [[0, 4, 0]], expected: [0, 0, 0] },
      { args: [[-2, 1, 3]], expected: [3, -6, -2] },
      { args: [[7, 1]], expected: [1, 7] },
    ],
  },
  'longest-consecutive-sequence': {
    fn: 'longestConsecutive',
    params: [['nums', 'int[]']],
    returns: 'int',
    statement: [
      'Devolva o tamanho da maior sequência de inteiros consecutivos (como 4, 5, 6, 7) que dá para formar com os valores de `nums`, sem importar a ordem em que aparecem.',
      'Resolva em O(n).',
    ],
    cases: [
      { args: [[10, 5, 12, 6, 11, 4, 7]], expected: 4 },
      { args: [[]], expected: 0 },
      { args: [[3, 3, 3]], expected: 1 },
      { args: [[1, 9, 2, 8, 3, 7, 0]], expected: 4 },
      { args: [[-3, -1, -2, 5]], expected: 3 },
    ],
  },
  'valid-palindrome': {
    fn: 'isPalindrome',
    params: [['s', 'string']],
    returns: 'bool',
    statement: [
      'Considerando só letras e dígitos e ignorando maiúsculas/minúsculas, `s` se lê igual de trás para frente? Devolva `true` ou `false`.',
    ],
    cases: [
      { args: ['Socorram-me, subi no onibus em Marrocos'], expected: true },
      { args: ['abc cba'], expected: true },
      { args: ['ab1a'], expected: false },
      { args: [' .,'], expected: true },
      { args: ['0P'], expected: false },
      { args: ['A1b2B1a'], expected: true },
      { args: ['A1b2B2a'], expected: false },
    ],
  },
  'two-sum-ii-input-array-is-sorted': {
    fn: 'twoSum',
    params: [
      ['numbers', 'int[]'],
      ['target', 'int'],
    ],
    returns: 'int[]',
    statement: [
      '`numbers` está em ordem crescente. Devolva `[i, j]`, com índices começando em 1 e `i < j`, tais que `numbers[i] + numbers[j] = target`.',
      'Sempre existe exatamente uma resposta. Use espaço extra O(1).',
    ],
    cases: [
      { args: [[1, 4, 6, 9, 12], 15], expected: [3, 4] },
      { args: [[-3, 0, 2], -1], expected: [1, 3] },
      { args: [[5, 25, 75], 100], expected: [2, 3] },
      { args: [[2, 2, 3], 4], expected: [1, 2] },
      { args: [[-10, -5, 0, 5, 20], 15], expected: [2, 5] },
    ],
  },
  '3sum': {
    fn: 'threeSum',
    params: [['nums', 'int[]']],
    returns: 'List<List<int>>',
    compare: 'unordered-deep',
    statement: [
      'Encontre todas as trincas de posições diferentes de `nums` cuja soma é zero. Devolva cada combinação de valores uma única vez, em qualquer ordem.',
    ],
    cases: [
      {
        args: [[-2, 0, 1, 1, 2, -1]],
        expected: [
          [-2, 0, 2],
          [-2, 1, 1],
          [-1, 0, 1],
        ],
      },
      { args: [[1, 2, 3]], expected: [] },
      { args: [[0, 0, 0, 0]], expected: [[0, 0, 0]] },
      {
        args: [[-4, 2, 2, -1, -1, 5]],
        expected: [
          [-4, 2, 2],
          [-4, -1, 5],
          [-1, -1, 2],
        ],
      },
      { args: [[3, -3]], expected: [] },
    ],
  },
  'container-with-most-water': {
    fn: 'maxArea',
    params: [['height', 'int[]']],
    returns: 'int',
    statement: [
      '`height[i]` é a altura de uma parede vertical na posição `i`. Escolha duas paredes que, com o chão, formem o recipiente com mais água: a área é a distância entre elas vezes a menor altura. Devolva essa área máxima.',
    ],
    cases: [
      { args: [[2, 7, 3, 2, 6, 4]], expected: 18 },
      { args: [[1, 1]], expected: 1 },
      { args: [[5, 1, 1, 5]], expected: 15 },
      { args: [[1, 2, 3, 4, 5]], expected: 6 },
      { args: [[0, 0, 0]], expected: 0 },
    ],
  },
  'trapping-rain-water': {
    fn: 'trap',
    params: [['height', 'int[]']],
    returns: 'int',
    statement: [
      '`height` descreve um relevo de colunas de largura 1. Depois de uma chuva forte, quantas unidades de água ficam presas entre as colunas?',
    ],
    cases: [
      { args: [[3, 0, 2, 0, 4]], expected: 7 },
      { args: [[0, 2, 0, 1, 0, 3, 1, 0, 2]], expected: 8 },
      { args: [[1, 2, 3]], expected: 0 },
      { args: [[5]], expected: 0 },
      { args: [[4, 1, 1, 4]], expected: 6 },
    ],
  },
  'best-time-to-buy-and-sell-stock': {
    fn: 'maxProfit',
    params: [['prices', 'int[]']],
    returns: 'int',
    statement: [
      '`prices[i]` é o preço de uma ação no dia `i`. Você pode comprar em um dia e vender em um dia posterior, uma única vez. Devolva o maior lucro possível, ou 0 se não der para lucrar.',
    ],
    cases: [
      { args: [[8, 3, 6, 2, 9, 4]], expected: 7 },
      { args: [[9, 7, 4, 1]], expected: 0 },
      { args: [[5]], expected: 0 },
      { args: [[1, 2]], expected: 1 },
      { args: [[3, 8, 1, 6]], expected: 5 },
    ],
  },
  'longest-substring-without-repeating-characters': {
    fn: 'lengthOfLongestSubstring',
    params: [['s', 'string']],
    returns: 'int',
    statement: ['Devolva o tamanho do maior trecho contínuo de `s` sem caracteres repetidos.'],
    cases: [
      { args: ['abcadcb'], expected: 4 },
      { args: ['zzzz'], expected: 1 },
      { args: [''], expected: 0 },
      { args: ['abba'], expected: 2 },
      { args: ['a b c'], expected: 3 },
      { args: ['dvdf'], expected: 3 },
    ],
  },
  'valid-parentheses': {
    fn: 'isValid',
    params: [['s', 'string']],
    returns: 'bool',
    statement: [
      '`s` contém só `()[]{}`. Devolva `true` se cada abertura é fechada pelo mesmo tipo e na ordem certa, e `false` caso contrário.',
    ],
    cases: [
      { args: ['{[()]}()'], expected: true },
      { args: ['([)]'], expected: false },
      { args: ['(('], expected: false },
      { args: ['}'], expected: false },
      { args: ['[]{}'], expected: true },
      { args: ['(]'], expected: false },
    ],
  },
  'daily-temperatures': {
    fn: 'dailyTemperatures',
    params: [['temperatures', 'int[]']],
    returns: 'int[]',
    statement: [
      'Para cada dia de `temperatures`, quantos dias é preciso esperar por uma temperatura estritamente maior? Use 0 quando esse dia não chegar.',
    ],
    cases: [
      { args: [[20, 18, 22, 19, 25, 21]], expected: [2, 1, 2, 1, 0, 0] },
      { args: [[30, 30, 30]], expected: [0, 0, 0] },
      { args: [[10, 20, 30]], expected: [1, 1, 0] },
      { args: [[35, 31, 33, 32, 36]], expected: [4, 1, 2, 1, 0] },
    ],
  },
  'binary-search': {
    fn: 'search',
    params: [
      ['nums', 'int[]'],
      ['target', 'int'],
    ],
    returns: 'int',
    statement: [
      '`nums` está em ordem crescente e sem repetições. Devolva o índice de `target`, ou -1 se ele não estiver no array. Resolva em O(log n).',
    ],
    cases: [
      { args: [[-5, 0, 3, 8, 13, 21], 8], expected: 3 },
      { args: [[-5, 0, 3, 8, 13, 21], 4], expected: -1 },
      { args: [[7], 7], expected: 0 },
      { args: [[1, 2], 2], expected: 1 },
      { args: [[2, 4, 6], 1], expected: -1 },
    ],
  },
  'search-in-rotated-sorted-array': {
    fn: 'search',
    params: [
      ['nums', 'int[]'],
      ['target', 'int'],
    ],
    returns: 'int',
    statement: [
      '`nums` era crescente e sem repetições, mas foi girado em algum ponto (por exemplo, `[1,2,3,4,5]` pode virar `[4,5,1,2,3]`). Devolva o índice de `target`, ou -1. Resolva em O(log n).',
    ],
    cases: [
      { args: [[6, 8, 9, 1, 3, 4], 3], expected: 4 },
      { args: [[6, 8, 9, 1, 3, 4], 7], expected: -1 },
      { args: [[5], 5], expected: 0 },
      { args: [[3, 1], 1], expected: 1 },
      { args: [[1, 2, 3, 4], 4], expected: 3 },
      { args: [[4, 5, 6, 7, 0, 1, 2], 5], expected: 1 },
    ],
  },
  'merge-intervals': {
    fn: 'merge',
    params: [['intervals', 'int[][]']],
    returns: 'int[][]',
    compare: 'unordered',
    statement: [
      'Cada item de `intervals` é `[início, fim]`. Junte todos os intervalos que se sobrepõem (inclusive os que só se tocam, como `[1,3]` e `[3,5]`) e devolva os intervalos resultantes, em qualquer ordem.',
    ],
    cases: [
      {
        args: [
          [
            [7, 9],
            [1, 4],
            [3, 6],
            [10, 11],
          ],
        ],
        expected: [
          [1, 6],
          [7, 9],
          [10, 11],
        ],
      },
      {
        args: [
          [
            [1, 3],
            [3, 5],
          ],
        ],
        expected: [[1, 5]],
      },
      {
        args: [
          [
            [2, 8],
            [3, 4],
          ],
        ],
        expected: [[2, 8]],
      },
      { args: [[[5, 5]]], expected: [[5, 5]] },
      {
        args: [
          [
            [1, 2],
            [4, 5],
            [2, 4],
          ],
        ],
        expected: [[1, 5]],
      },
    ],
  },
  'climbing-stairs': {
    fn: 'climbStairs',
    params: [['n', 'int']],
    returns: 'int',
    statement: [
      'Uma escada tem `n` degraus e você sobe 1 ou 2 por vez. De quantas maneiras diferentes dá para chegar ao topo?',
    ],
    cases: [
      { args: [1], expected: 1 },
      { args: [2], expected: 2 },
      { args: [4], expected: 5 },
      { args: [7], expected: 21 },
      { args: [30], expected: 1346269 },
    ],
  },
  ...LINEAR_SPECS,
  ...STRUCTURE_SPECS,
  ...SEARCH_SPECS,
};
