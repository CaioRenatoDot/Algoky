/**
 * Soluções de referência dos problemas executáveis de `content/run/`. Listas
 * ligadas chegam como arrays; árvores, como arrays por nível (com null).
 */
type Fn = (...args: never[]) => unknown;

interface Node {
  val: number;
  left: Node | null;
  right: Node | null;
}
type Level = Array<number | null>;

function tree(values: Level): Node | null {
  if (!values.length || values[0] === null) return null;
  const root: Node = { val: values[0]!, left: null, right: null };
  const queue = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    for (const side of ['left', 'right'] as const) {
      const v = values[i++];
      if (v !== null && v !== undefined)
        queue.push((node[side] = { val: v, left: null, right: null }));
    }
  }
  return root;
}

function levels(root: Node | null): Level {
  const out: Level = [];
  const queue: Array<Node | null> = [root];
  while (queue.length) {
    const node = queue.shift()!;
    out.push(node ? node.val : null);
    if (node) queue.push(node.left, node.right);
  }
  while (out.length && out.at(-1) === null) out.pop();
  return out;
}

function inorder(root: Node | null, out: number[] = []): number[] {
  if (root) {
    inorder(root.left, out);
    out.push(root.val);
    inorder(root.right, out);
  }
  return out;
}

function byLevel(root: Node | null): number[][] {
  const out: number[][] = [];
  let row = root ? [root] : [];
  while (row.length) {
    out.push(row.map((n) => n.val));
    row = row.flatMap((n) => [n.left, n.right].filter((c): c is Node => c !== null));
  }
  return out;
}

const DIRS = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
] as const;

/** Busca em profundidade por `word` a partir de cada célula. */
function onBoard(board: string[][], word: string): boolean {
  const used = board.map((r) => r.map(() => false));
  const go = (r: number, c: number, i: number): boolean => {
    if (i === word.length) return true;
    if (board[r]?.[c] !== word[i] || used[r]![c]) return false;
    used[r]![c] = true;
    const ok = DIRS.some(([dr, dc]) => go(r + dr, c + dc, i + 1));
    used[r]![c] = false;
    return ok;
  };
  return board.some((row, r) => row.some((_, c) => go(r, c, 0)));
}

/** Componentes conexos de um grafo não direcionado (vértices 0..n-1). */
function components(n: number, edges: number[][]): number[] {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x]!)));
  for (const [a, b] of edges) parent[find(a!)] = find(b!);
  return parent.map((_, i) => find(i));
}

/** Todos os subconjuntos, na ordem dos índices. */
function powerSet<T>(items: T[]): T[][] {
  return items.reduce<T[][]>((acc, x) => [...acc, ...acc.map((s) => [...s, x])], [[]]);
}

function permutations<T>(items: T[]): T[][] {
  if (items.length <= 1) return [items];
  return items.flatMap((x, i) =>
    permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((p) => [x, ...p]),
  );
}

const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);

export const MORE_REFERENCE: Record<string, Fn> = {
  // Janela deslizante: força bruta em todos os trechos.
  'longest-repeating-character-replacement': (s: string, k: number) => {
    let best = 0;
    for (let i = 0; i < s.length; i++)
      for (let j = i + 1; j <= s.length; j++) {
        const part = s.slice(i, j);
        const top = Math.max(...[...part].map((ch) => part.split(ch).length - 1));
        if (part.length - top <= k) best = Math.max(best, part.length);
      }
    return best;
  },
  'permutation-in-string': (s1: string, s2: string) => {
    const key = [...s1].sort().join('');
    for (let i = 0; i + s1.length <= s2.length; i++)
      if ([...s2.slice(i, i + s1.length)].sort().join('') === key) return true;
    return false;
  },
  'minimum-window-substring': (s: string, t: string) => {
    const covers = (part: string) => {
      const rest = [...part];
      return [...t].every((ch) => {
        const i = rest.indexOf(ch);
        if (i === -1) return false;
        rest.splice(i, 1);
        return true;
      });
    };
    let best = '';
    for (let i = 0; i < s.length; i++)
      for (let j = i + 1; j <= s.length; j++)
        if (covers(s.slice(i, j)) && (!best || j - i < best.length)) best = s.slice(i, j);
    return best;
  },
  'find-pivot-index': (nums: number[]) =>
    nums.findIndex((_, i) => sum(nums.slice(0, i)) === sum(nums.slice(i + 1))),
  'subarray-sum-equals-k': (nums: number[], k: number) => {
    let count = 0;
    for (let i = 0; i < nums.length; i++)
      for (let j = i + 1; j <= nums.length; j++) if (sum(nums.slice(i, j)) === k) count++;
    return count;
  },
  'contiguous-array': (nums: number[]) => {
    let best = 0;
    for (let i = 0; i < nums.length; i++)
      for (let j = i + 1; j <= nums.length; j++)
        if (sum(nums.slice(i, j)) * 2 === j - i) best = Math.max(best, j - i);
    return best;
  },
  'evaluate-reverse-polish-notation': (tokens: string[]) => {
    const stack: number[] = [];
    for (const t of tokens) {
      if (!'+-*/'.includes(t) || t.length > 1) {
        stack.push(Number(t));
        continue;
      }
      const b = stack.pop()!;
      const a = stack.pop()!;
      stack.push(t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : Math.trunc(a / b));
    }
    return stack[0];
  },
  'largest-rectangle-in-histogram': (h: number[]) => {
    let best = 0;
    for (let i = 0; i < h.length; i++)
      for (let j = i; j < h.length; j++)
        best = Math.max(best, (j - i + 1) * Math.min(...h.slice(i, j + 1)));
    return best;
  },
  'search-a-2d-matrix': (matrix: number[][], target: number) => matrix.flat().includes(target),
  'koko-eating-bananas': (piles: number[], h: number) => {
    for (let k = 1; ; k++) if (sum(piles.map((p) => Math.ceil(p / k))) <= h) return k;
  },
  'find-minimum-in-rotated-sorted-array': (nums: number[]) => Math.min(...nums),
  'insert-interval': (intervals: number[][], add: number[]) => {
    const out: number[][] = [];
    for (const [s, e] of [...intervals, add].sort((a, b) => a[0]! - b[0]!)) {
      const top = out.at(-1);
      if (top && s! <= top[1]!) top[1] = Math.max(top[1]!, e!);
      else out.push([s!, e!]);
    }
    return out;
  },
  'non-overlapping-intervals': (intervals: number[][]) => {
    // Maior subconjunto sem sobreposição, testando todos.
    const ok = (set: number[][]) => {
      const sorted = [...set].sort((a, b) => a[0]! - b[0]!);
      return sorted.every((iv, i) => i === 0 || sorted[i - 1]![1]! <= iv[0]!);
    };
    const keep = Math.max(
      ...powerSet(intervals)
        .filter(ok)
        .map((s) => s.length),
    );
    return intervals.length - keep;
  },
  'maximum-subarray': (nums: number[]) => {
    let best = -Infinity;
    for (let i = 0; i < nums.length; i++)
      for (let j = i + 1; j <= nums.length; j++) best = Math.max(best, sum(nums.slice(i, j)));
    return best;
  },
  'jump-game': (nums: number[]) => {
    const reach = nums.map(() => false);
    reach[0] = true;
    nums.forEach((x, i) => {
      if (reach[i]) for (let j = 1; j <= x && i + j < nums.length; j++) reach[i + j] = true;
    });
    return reach.at(-1);
  },
  'jump-game-ii': (nums: number[]) => {
    const dist = nums.map(() => Infinity);
    dist[0] = 0;
    nums.forEach((x, i) => {
      for (let j = 1; j <= x && i + j < nums.length; j++)
        dist[i + j] = Math.min(dist[i + j]!, dist[i]! + 1);
    });
    return dist.at(-1);
  },
  'partition-labels': (s: string) => {
    const out: number[] = [];
    let start = 0;
    for (let i = 1; i <= s.length; i++) {
      const left = new Set(s.slice(start, i));
      if (![...s.slice(i)].some((ch) => left.has(ch))) {
        out.push(i - start);
        start = i;
      }
    }
    return out;
  },
  'single-number': (nums: number[]) => nums.find((x) => nums.indexOf(x) === nums.lastIndexOf(x)),
  'number-of-1-bits': (n: number) => [...n.toString(2)].filter((b) => b === '1').length,
  'counting-bits': (n: number) =>
    Array.from({ length: n + 1 }, (_, i) => [...i.toString(2)].filter((b) => b === '1').length),
  'missing-number': (nums: number[]) => {
    for (let i = 0; ; i++) if (!nums.includes(i)) return i;
  },
  'rotate-image': (matrix: number[][]) => {
    const n = matrix.length;
    const copy = matrix.map((r) => [...r]);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) matrix[c]![n - 1 - r] = copy[r]![c]!;
  },
  'spiral-matrix': (matrix: number[][]) => {
    const out: number[] = [];
    let m = matrix.map((r) => [...r]);
    while (m.length) {
      out.push(...m.shift()!);
      // Gira o resto no sentido anti-horário: a coluna da direita vira a linha de cima.
      m = (m[0] ?? []).map((_, c) => m.map((row) => row[row.length - 1 - c]!));
    }
    return out;
  },
  'set-matrix-zeroes': (matrix: number[][]) => {
    const rows = new Set<number>();
    const cols = new Set<number>();
    matrix.forEach((row, r) =>
      row.forEach((x, c) => {
        if (x === 0) {
          rows.add(r);
          cols.add(c);
        }
      }),
    );
    matrix.forEach((row, r) =>
      row.forEach((_, c) => {
        if (rows.has(r) || cols.has(c)) row[c] = 0;
      }),
    );
  },

  // Listas ligadas (como arrays).
  'reverse-linked-list': (head: number[]) => [...head].reverse(),
  'merge-two-sorted-lists': (a: number[], b: number[]) => [...a, ...b].sort((x, y) => x - y),
  'reorder-list': (head: number[]) => {
    const src = [...head];
    head.length = 0;
    for (let i = 0, j = src.length - 1; i <= j; i++, j--) {
      head.push(src[i]!);
      if (i !== j) head.push(src[j]!);
    }
  },
  'remove-nth-node-from-end-of-list': (head: number[], n: number) =>
    head.filter((_, i) => i !== head.length - n),

  // Árvores.
  'invert-binary-tree': (root: Level) => {
    const flip = (node: Node | null): Node | null =>
      node && { val: node.val, left: flip(node.right), right: flip(node.left) };
    return levels(flip(tree(root)));
  },
  'maximum-depth-of-binary-tree': (root: Level) => byLevel(tree(root)).length,
  'same-tree': (p: Level, q: Level) =>
    JSON.stringify(levels(tree(p))) === JSON.stringify(levels(tree(q))),
  'diameter-of-binary-tree': (root: Level) => {
    let best = 0;
    const depth = (node: Node | null): number => {
      if (!node) return 0;
      const l = depth(node.left);
      const r = depth(node.right);
      best = Math.max(best, l + r);
      return 1 + Math.max(l, r);
    };
    depth(tree(root));
    return best;
  },
  'validate-binary-search-tree': (root: Level) =>
    inorder(tree(root)).every((x, i, a) => i === 0 || a[i - 1]! < x),
  'kth-smallest-element-in-a-bst': (root: Level, k: number) => inorder(tree(root))[k - 1],
  'binary-tree-maximum-path-sum': (root: Level) => {
    let best = -Infinity;
    const gain = (node: Node | null): number => {
      if (!node) return 0;
      const l = Math.max(0, gain(node.left));
      const r = Math.max(0, gain(node.right));
      best = Math.max(best, node.val + l + r);
      return node.val + Math.max(l, r);
    };
    gain(tree(root));
    return best;
  },
  'binary-tree-level-order-traversal': (root: Level) => byLevel(tree(root)),
  'binary-tree-right-side-view': (root: Level) => byLevel(tree(root)).map((row) => row.at(-1)),

  // Heaps (ordenando, que é o jeito lento).
  'last-stone-weight': (stones: number[]) => {
    const s = [...stones];
    while (s.length > 1) {
      s.sort((a, b) => a - b);
      const y = s.pop()!;
      const x = s.pop()!;
      if (y !== x) s.push(y - x);
    }
    return s[0] ?? 0;
  },
  'k-closest-points-to-origin': (points: number[][], k: number) =>
    [...points].sort((a, b) => a[0]! ** 2 + a[1]! ** 2 - (b[0]! ** 2 + b[1]! ** 2)).slice(0, k),
  'kth-largest-element-in-an-array': (nums: number[], k: number) =>
    [...nums].sort((a, b) => b - a)[k - 1],

  // Backtracking.
  subsets: (nums: number[]) => powerSet(nums),
  permutations: (nums: number[]) => permutations(nums),
  'combination-sum': (candidates: number[], target: number) => {
    const out: number[][] = [];
    const go = (from: number, left: number, picked: number[]) => {
      if (left === 0) out.push(picked);
      for (let i = from; i < candidates.length; i++)
        if (candidates[i]! <= left) go(i, left - candidates[i]!, [...picked, candidates[i]!]);
    };
    go(0, target, []);
    return out;
  },
  'generate-parentheses': (n: number) => {
    const out: string[] = [];
    const go = (s: string) => {
      if (s.length === 2 * n) {
        let depth = 0;
        for (const ch of s) if ((depth += ch === '(' ? 1 : -1) < 0) return;
        if (depth === 0) out.push(s);
        return;
      }
      go(s + '(');
      go(s + ')');
    };
    go('');
    return out;
  },
  'letter-combinations-of-a-phone-number': (digits: string) => {
    if (!digits) return [];
    const keys = ['', '', 'abc', 'def', 'ghi', 'jkl', 'mno', 'pqrs', 'tuv', 'wxyz'];
    return [...digits].reduce<string[]>(
      (acc, d) => acc.flatMap((p) => [...keys[Number(d)]!].map((ch) => p + ch)),
      [''],
    );
  },
  'word-search': (board: string[][], word: string) => onBoard(board, word),

  // Grafos.
  'flood-fill': (image: number[][], sr: number, sc: number, color: number) => {
    const out = image.map((r) => [...r]);
    const from = image[sr]![sc]!;
    const seen = new Set<string>();
    const stack = [[sr, sc]];
    while (stack.length) {
      const [r, c] = stack.pop()!;
      if (image[r!]?.[c!] !== from || seen.has(`${r},${c}`)) continue;
      seen.add(`${r},${c}`);
      out[r!]![c!] = color;
      for (const [dr, dc] of DIRS) stack.push([r! + dr, c! + dc]);
    }
    return out;
  },
  'number-of-islands': (grid: string[][]) => {
    const cols = grid[0]!.length;
    const edges: number[][] = [];
    grid.forEach((row, r) =>
      row.forEach((x, c) => {
        if (x !== '1') return;
        if (grid[r]![c + 1] === '1') edges.push([r * cols + c, r * cols + c + 1]);
        if (grid[r + 1]?.[c] === '1') edges.push([r * cols + c, (r + 1) * cols + c]);
      }),
    );
    const root = components(grid.length * cols, edges);
    return new Set(grid.flat().flatMap((x, i) => (x === '1' ? [root[i]] : []))).size;
  },
  'rotting-oranges': (grid: number[][]) => {
    let g = grid.map((r) => [...r]);
    for (let minute = 0; ; minute++) {
      if (!g.flat().includes(1)) return minute;
      const next = g.map((row, r) =>
        row.map((x, c) => (x === 1 && DIRS.some(([dr, dc]) => g[r + dr]?.[c + dc] === 2) ? 2 : x)),
      );
      if (JSON.stringify(next) === JSON.stringify(g)) return -1;
      g = next;
    }
  },
  'course-schedule': (n: number, pre: number[][]) => kahn(n, pre).length === n,
  'course-schedule-ii': (n: number, pre: number[][]) => {
    const order = kahn(n, pre);
    return order.length === n ? order : [];
  },
  'find-if-path-exists-in-graph': (n: number, edges: number[][], a: number, b: number) => {
    const root = components(n, edges);
    return root[a] === root[b];
  },
  'number-of-provinces': (m: number[][]) => {
    const edges = m.flatMap((row, i) => row.flatMap((x, j) => (x ? [[i, j]] : [])));
    return new Set(components(m.length, edges)).size;
  },
  'redundant-connection': (edges: number[][]) => {
    // A última aresta cuja remoção deixa o grafo conexo (e portanto uma árvore).
    for (let i = edges.length - 1; i >= 0; i--) {
      const rest = edges.filter((_, j) => j !== i).map(([a, b]) => [a! - 1, b! - 1]);
      if (new Set(components(edges.length, rest)).size === 1) return edges[i];
    }
    return [];
  },
  'word-search-ii': (board: string[][], words: string[]) => words.filter((w) => onBoard(board, w)),

  // Programação dinâmica (recursão com memo ou tabela direta).
  'min-cost-climbing-stairs': (cost: number[]) => {
    const memo = new Map<number, number>();
    const from = (i: number): number => {
      if (i >= cost.length) return 0;
      if (!memo.has(i)) memo.set(i, cost[i]! + Math.min(from(i + 1), from(i + 2)));
      return memo.get(i)!;
    };
    return Math.min(from(0), from(1));
  },
  'house-robber': (nums: number[]) =>
    Math.max(
      ...powerSet(nums.map((_, i) => i))
        .filter((s) => s.every((x, i) => i === 0 || x - s[i - 1]! > 1))
        .map((s) => sum(s.map((i) => nums[i]!))),
    ),
  'coin-change': (coins: number[], amount: number) => {
    const best = [0];
    for (let a = 1; a <= amount; a++)
      best[a] = Math.min(...coins.map((c) => (c <= a ? best[a - c]! + 1 : Infinity)));
    return best[amount] === Infinity ? -1 : best[amount];
  },
  'word-break': (s: string, dict: string[]) => {
    const can = (i: number): boolean =>
      i === s.length || dict.some((w) => s.startsWith(w, i) && can(i + w.length));
    return can(0);
  },
  'longest-increasing-subsequence': (nums: number[]) =>
    Math.max(
      ...powerSet(nums)
        .filter((s) => s.every((x, i) => i === 0 || s[i - 1]! < x))
        .map((s) => s.length),
    ),
  'unique-paths': (m: number, n: number) => {
    // C(m + n - 2, m - 1)
    let r = 1;
    for (let i = 1; i < m; i++) r = (r * (n - 1 + i)) / i;
    return Math.round(r);
  },
  'minimum-path-sum': (grid: number[][]) => {
    const go = (r: number, c: number): number => {
      const here = grid[r]![c]!;
      const down = r + 1 < grid.length ? go(r + 1, c) : Infinity;
      const right = c + 1 < grid[0]!.length ? go(r, c + 1) : Infinity;
      return here + (down === Infinity && right === Infinity ? 0 : Math.min(down, right));
    };
    return go(0, 0);
  },
  'longest-common-subsequence': (a: string, b: string) => {
    const t = Array.from({ length: a.length + 1 }, () => Array<number>(b.length + 1).fill(0));
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        t[i]![j] =
          a[i - 1] === b[j - 1] ? t[i - 1]![j - 1]! + 1 : Math.max(t[i - 1]![j]!, t[i]![j - 1]!);
    return t[a.length]![b.length];
  },
  'edit-distance': (a: string, b: string) => {
    const t = Array.from({ length: a.length + 1 }, (_, i) =>
      Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
    );
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        t[i]![j] =
          a[i - 1] === b[j - 1]
            ? t[i - 1]![j - 1]!
            : 1 + Math.min(t[i - 1]![j]!, t[i]![j - 1]!, t[i - 1]![j - 1]!);
    return t[a.length]![b.length];
  },
};

/** Ordenação topológica de Kahn; devolve menos de n vértices se houver ciclo. */
function kahn(n: number, pre: number[][]): number[] {
  const indeg = Array<number>(n).fill(0);
  for (const [a] of pre) indeg[a!]!++;
  const order: number[] = [];
  const queue = indeg.flatMap((d, i) => (d === 0 ? [i] : []));
  while (queue.length) {
    const v = queue.shift()!;
    order.push(v);
    for (const [a, b] of pre) if (b === v && --indeg[a!]! === 0) queue.push(a!);
  }
  return order;
}
