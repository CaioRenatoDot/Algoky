import { tonesFor, type VizLayout, type VizResult, type VizStep } from './steps.ts';

export interface TreeNode {
  value: number;
  left: number | null;
  right: number | null;
  parent: number | null;
  depth: number;
}

const MAX_NODES = 15;
const MAX_DEPTH = 4;

/**
 * Lê a árvore no formato do LeetCode (por nível, com `null` para filhos
 * ausentes). Entradas inválidas contam como `null`; o excesso é ignorado.
 */
export function parseTree(text: string): TreeNode[] {
  const tokens = text
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map((t) => (Number.isFinite(Number(t)) && Math.abs(Number(t)) < 1000 ? Number(t) : null));
  const nodes: TreeNode[] = [];
  const root = tokens[0];
  if (root === undefined || root === null) return nodes;
  nodes.push({ value: root, left: null, right: null, parent: null, depth: 0 });
  let t = 1;
  for (let i = 0; i < nodes.length && t < tokens.length; i++) {
    const node = nodes[i]!;
    for (const side of ['left', 'right'] as const) {
      const value = tokens[t++];
      if (value === undefined || value === null) continue;
      if (nodes.length >= MAX_NODES || node.depth >= MAX_DEPTH) continue;
      node[side] = nodes.length;
      nodes.push({ value, left: null, right: null, parent: i, depth: node.depth + 1 });
    }
  }
  return nodes;
}

/** Coluna de cada nó = posição na travessia in-order, então nada se sobrepõe. */
function treeLayout(nodes: TreeNode[]): VizLayout {
  const x: number[] = [];
  let next = 0;
  const visit = (i: number | null) => {
    if (i === null) return;
    visit(nodes[i]!.left);
    x[i] = next++;
    visit(nodes[i]!.right);
  };
  if (nodes.length) visit(0);
  return {
    type: 'tree',
    nodes: nodes.map((n, i) => ({ x: x[i]!, depth: n.depth, parent: n.parent })),
  };
}

const emptyTree = (): VizResult => ({
  cells: [],
  layout: { type: 'tree', nodes: [] },
  steps: [{ pointers: {}, tones: {}, message: 'Árvore vazia: nada a percorrer.', facts: [] }],
});

/** DFS: altura de cada nó e diâmetro da árvore. */
export function treeDfsSteps(nodes: TreeNode[]): VizResult {
  if (!nodes.length) return emptyTree();
  const steps: VizStep[] = [];
  const heights = new Map<number, number>();
  const stack: number[] = [];
  let best = 0;
  const push = (active: number | null, message: string) =>
    steps.push({
      pointers: Object.fromEntries([...heights].map(([i, h]) => [i, [`h=${h}`]])),
      tones: tonesFor(nodes.length, (i) =>
        i === active
          ? 'active'
          : stack.includes(i)
            ? 'window'
            : heights.has(i)
              ? 'found'
              : undefined,
      ),
      message,
      facts: [['diâmetro', String(best)]],
      strip: {
        label: 'Pilha de chamadas (base → topo)',
        items: stack.map((i) => nodes[i]!.value),
      },
    });

  push(null, 'Cada nó pergunta a altura aos filhos, combina as respostas e devolve a sua ao pai.');
  const height = (i: number | null): number => {
    if (i === null) return 0;
    const node = nodes[i]!;
    stack.push(i);
    const leaf = node.left === null && node.right === null;
    push(
      i,
      leaf
        ? `Entramos em ${node.value}, uma folha: os dois filhos nulos têm altura 0.`
        : `Entramos em ${node.value}. Antes de responder, ele precisa da altura dos filhos.`,
    );
    const left = height(node.left);
    const right = height(node.right);
    const improved = left + right > best;
    best = Math.max(best, left + right);
    const h = 1 + Math.max(left, right);
    heights.set(i, h);
    push(
      i,
      `${node.value} recebe ${left} (esquerda) e ${right} (direita). Caminho por ele: ${left + right}${improved ? ', novo recorde' : ''}. Devolve a altura ${h}.`,
    );
    stack.pop();
    return h;
  };
  height(0);
  push(
    null,
    `Fim. O maior caminho entre dois nós tem ${best} ${best === 1 ? 'aresta' : 'arestas'}.`,
  );
  return { cells: nodes.map((n) => n.value), steps, layout: treeLayout(nodes) };
}

/** BFS: travessia por níveis. */
export function treeBfsSteps(nodes: TreeNode[]): VizResult {
  if (!nodes.length) return emptyTree();
  const steps: VizStep[] = [];
  const levels: number[][] = [];
  const done = new Set<number>();
  const queue: number[] = [0];
  const push = (active: number | null, message: string) =>
    steps.push({
      pointers: {},
      tones: tonesFor(nodes.length, (i) =>
        i === active ? 'active' : queue.includes(i) ? 'window' : done.has(i) ? 'found' : undefined,
      ),
      message,
      facts: [['níveis', levels.map((l) => `[${l.join(', ')}]`).join(' ') || '[]']],
      strip: { label: 'Fila (frente → fim)', items: queue.map((i) => nodes[i]!.value) },
    });

  push(null, 'A fila começa só com a raiz.');
  while (queue.length) {
    const size = queue.length;
    levels.push([]);
    push(
      null,
      `Nível ${levels.length}: a fila tem ${size} ${size === 1 ? 'nó' : 'nós'}, então processamos exatamente ${size}.`,
    );
    for (let n = 0; n < size; n++) {
      const i = queue.shift()!;
      const node = nodes[i]!;
      levels.at(-1)!.push(node.value);
      const children = [node.left, node.right].filter((c) => c !== null);
      queue.push(...children);
      const names = children.map((c) => nodes[c]!.value).join(' e ');
      push(
        i,
        children.length === 0
          ? `${node.value} sai da fila. Não tem filhos para enfileirar.`
          : `${node.value} sai da fila e ${names} ${children.length === 1 ? 'entra' : 'entram'} no fim.`,
      );
      done.add(i);
    }
  }
  push(null, `Fim. A árvore tem ${levels.length} ${levels.length === 1 ? 'nível' : 'níveis'}.`);
  return { cells: nodes.map((n) => n.value), steps, layout: treeLayout(nodes) };
}
