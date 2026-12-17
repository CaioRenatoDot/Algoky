import type { TemplateLanguage } from './types.ts';

/**
 * Tipos dos parâmetros e retornos dos problemas executáveis. As variantes
 * `List<...>` só mudam a assinatura em Java (onde o LeetCode usa listas);
 * em Python e TypeScript elas são iguais aos arrays.
 */
export type ArgType =
  | 'int'
  | 'double'
  | 'bool'
  | 'string'
  | 'int[]'
  | 'int[][]'
  | 'string[]'
  | 'char[][]'
  | 'List<int>'
  | 'List<string>'
  | 'List<List<int>>'
  | 'List<List<string>>'
  | 'ListNode'
  | 'TreeNode'
  | 'void';

/**
 * Como comparar a saída com a esperada:
 * - `exact`: igualdade profunda;
 * - `unordered`: a ordem dos itens da lista não importa;
 * - `unordered-deep`: nem a ordem da lista nem a de cada sublista importam;
 * - `float`: número com tolerância de 1e-5;
 * - `topo-order`: qualquer ordem topológica válida (args: n, arestas [a, b] com b antes de a).
 */
export type Compare = 'exact' | 'unordered' | 'unordered-deep' | 'float' | 'topo-order';

export interface RunCase {
  args: unknown[];
  expected: unknown;
}

export interface RunSpec {
  /** Nome do método, igual ao do LeetCode. */
  fn: string;
  params: Array<[name: string, type: ArgType]>;
  returns: ArgType;
  /** Em funções void que alteram a entrada: índice do parâmetro conferido. */
  mutates?: number;
  compare?: Compare;
  /** Enunciado próprio, em parágrafos (aceita `código inline`). */
  statement: string[];
  cases: RunCase[];
}

/** Linguagens que rodam no navegador. */
export const RUNNABLE_LANGUAGES: readonly TemplateLanguage[] = ['python', 'typescript'];

/** Quantos casos aparecem como exemplo no enunciado. */
export const EXAMPLE_COUNT = 2;

const PY: Record<ArgType, string> = {
  int: 'int',
  double: 'float',
  bool: 'bool',
  string: 'str',
  'int[]': 'List[int]',
  'int[][]': 'List[List[int]]',
  'string[]': 'List[str]',
  'char[][]': 'List[List[str]]',
  'List<int>': 'List[int]',
  'List<string>': 'List[str]',
  'List<List<int>>': 'List[List[int]]',
  'List<List<string>>': 'List[List[str]]',
  ListNode: 'Optional[ListNode]',
  TreeNode: 'Optional[TreeNode]',
  void: 'None',
};

const TS: Record<ArgType, string> = {
  int: 'number',
  double: 'number',
  bool: 'boolean',
  string: 'string',
  'int[]': 'number[]',
  'int[][]': 'number[][]',
  'string[]': 'string[]',
  'char[][]': 'string[][]',
  'List<int>': 'number[]',
  'List<string>': 'string[]',
  'List<List<int>>': 'number[][]',
  'List<List<string>>': 'string[][]',
  ListNode: 'ListNode | null',
  TreeNode: 'TreeNode | null',
  void: 'void',
};

const JAVA: Record<ArgType, string> = {
  int: 'int',
  double: 'double',
  bool: 'boolean',
  string: 'String',
  'int[]': 'int[]',
  'int[][]': 'int[][]',
  'string[]': 'String[]',
  'char[][]': 'char[][]',
  'List<int>': 'List<Integer>',
  'List<string>': 'List<String>',
  'List<List<int>>': 'List<List<Integer>>',
  'List<List<string>>': 'List<List<String>>',
  ListNode: 'ListNode',
  TreeNode: 'TreeNode',
  void: 'void',
};

/** Assinatura inicial no formato do LeetCode, para colar lá depois. */
export function starterCode(spec: RunSpec, language: TemplateLanguage): string {
  const { fn, params, returns } = spec;
  if (language === 'python') {
    const args = ['self', ...params.map(([n, t]) => `${n}: ${PY[t]}`)].join(', ');
    return `class Solution:\n    def ${fn}(${args}) -> ${PY[returns]}:\n        \n`;
  }
  if (language === 'typescript') {
    const args = params.map(([n, t]) => `${n}: ${TS[t]}`).join(', ');
    return `function ${fn}(${args}): ${TS[returns]} {\n    \n}\n`;
  }
  const args = params.map(([n, t]) => `${JAVA[t]} ${n}`).join(', ');
  return `class Solution {\n    public ${JAVA[returns]} ${fn}(${args}) {\n        \n    }\n}\n`;
}

/** Valor em notação compacta, como no LeetCode: [1,2], "abc", true. */
export function formatValue(value: unknown): string {
  return value === undefined ? 'undefined' : JSON.stringify(value);
}

/** "nums = [2,7], target = 9" */
export function formatArgs(spec: RunSpec, args: unknown[]): string {
  return spec.params.map(([name], i) => `${name} = ${formatValue(args[i])}`).join(', ');
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b))
    return a.length === b.length && a.every((x, i) => deepEqual(x, b[i]));
  if (typeof a === 'number' && typeof b === 'number') return Number.isNaN(a) && Number.isNaN(b);
  return false;
}

const key = (v: unknown) => JSON.stringify(v) ?? 'undefined';
const sortedCopy = (list: unknown[]) => [...list].sort((x, y) => key(x).localeCompare(key(y)));

function validTopoOrder(args: unknown[], got: unknown): boolean {
  const [n, prerequisites] = args as [number, Array<[number, number]>];
  if (!Array.isArray(got) || got.length !== n) return false;
  const position = new Map<unknown, number>(got.map((v, i) => [v, i]));
  if (
    position.size !== n ||
    ![...position.keys()].every(
      (v) => Number.isInteger(v) && (v as number) >= 0 && (v as number) < n,
    )
  )
    return false;
  return prerequisites.every(([course, before]) => position.get(before)! < position.get(course)!);
}

/** A saída do usuário está certa? `got` chega como JSON (arrays, números, strings, booleanos). */
export function judge(spec: RunSpec, args: unknown[], expected: unknown, got: unknown): boolean {
  switch (spec.compare ?? 'exact') {
    case 'exact':
      return deepEqual(got, expected);
    case 'float':
      return typeof got === 'number' && Math.abs(got - (expected as number)) <= 1e-5;
    case 'unordered':
      return (
        Array.isArray(got) &&
        Array.isArray(expected) &&
        deepEqual(sortedCopy(got), sortedCopy(expected))
      );
    case 'unordered-deep': {
      if (!Array.isArray(got) || !Array.isArray(expected)) return false;
      const norm = (list: unknown[]) =>
        sortedCopy(list.map((x) => (Array.isArray(x) ? sortedCopy(x) : x)));
      return deepEqual(norm(got), norm(expected));
    }
    case 'topo-order':
      // Sem ordem possível, a resposta esperada é a lista vazia.
      return Array.isArray(expected) && expected.length === 0
        ? Array.isArray(got) && got.length === 0
        : validTopoOrder(args, got);
  }
}
