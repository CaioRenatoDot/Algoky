import { PATTERNS } from '@algoky/shared';
import { describe, expect, it } from 'vitest';
import { gridBfsSteps, lcsSteps, parseGrid } from '../src/components/visualizer/gridSteps.ts';
import {
  coinChangeSteps,
  nextGreaterSteps,
  prefixSumSteps,
  type VizResult,
} from '../src/components/visualizer/steps.ts';
import {
  parseTree,
  treeBfsSteps,
  treeDfsSteps,
  type TreeNode,
} from '../src/components/visualizer/treeSteps.ts';
import {
  parseEdges,
  parseWords,
  topoSortSteps,
  trieSteps,
  unionFindSteps,
} from '../src/components/visualizer/graphSteps.ts';
import {
  jumpGameSteps,
  mergeIntervalsSteps,
  parseIntervals,
  singleNumberSteps,
  spiralSteps,
  twoSumHashSteps,
} from '../src/components/visualizer/classicSteps.ts';
import {
  kthLargestSteps,
  nQueensSteps,
  reverseListSteps,
} from '../src/components/visualizer/structSteps.ts';
import { VISUALIZER_TITLE } from '../src/components/visualizer/Visualizer.tsx';

// PRNG determinístico: os casos aleatórios são sempre os mesmos.
let seed = 7;
const rand = (n: number) => {
  seed = (seed * 1103515245 + 12345) % 2 ** 31;
  return Math.floor((seed / 2 ** 31) * n);
};
const randomArray = (len: number, min: number, max: number) =>
  Array.from({ length: len }, () => min + rand(max - min + 1));
const times = (n: number, fn: () => void) => Array.from({ length: n }).forEach(fn);

const last = (r: VizResult) => r.steps.at(-1)!;
const fact = (r: VizResult, key: string) => last(r).facts.find(([k]) => k === key)?.[1];
const toned = (r: VizResult, tone: string) =>
  Object.entries(last(r).tones)
    .filter(([, t]) => t === tone)
    .map(([i]) => Number(i));

it('todo padrão com visualizador tem um configurado', () => {
  const kinds = PATTERNS.flatMap((p) => (p.visualizer ? [p.visualizer] : []));
  expect(new Set(kinds).size).toBe(kinds.length);
  expect(kinds.sort()).toEqual(Object.keys(VISUALIZER_TITLE).sort());
});

describe('visualizador: próximo maior', () => {
  it('concorda com a força bruta', () => {
    times(50, () => {
      const nums = randomArray(rand(9), -5, 9);
      const expected = nums.map((x, i) => nums.slice(i + 1).find((y) => y > x) ?? -1);
      expect(last(nextGreaterSteps(nums)).row!.values).toEqual(expected);
    });
  });
});

describe('visualizador: prefix sum', () => {
  it('concorda com a força bruta, inclusive com negativos', () => {
    times(50, () => {
      const nums = randomArray(rand(9), -3, 3);
      const k = rand(7) - 3;
      let expected = 0;
      for (let i = 0; i < nums.length; i++)
        for (let j = i, sum = 0; j < nums.length; j++) if ((sum += nums[j]!) === k) expected++;
      expect(fact(prefixSumSteps(nums, k), 'resposta')).toBe(String(expected));
    });
  });
});

describe('visualizador: coin change', () => {
  const brute = (coins: number[], v: number): number =>
    v === 0
      ? 0
      : Math.min(Infinity, ...coins.filter((c) => c <= v).map((c) => 1 + brute(coins, v - c)));

  it('concorda com a força bruta e as moedas citadas somam o alvo', () => {
    times(30, () => {
      const coins = randomArray(1 + rand(3), 2, 7);
      const amount = rand(13);
      const expected = brute(coins, amount);
      const result = coinChangeSteps(coins, amount);
      expect(fact(result, 'resposta')).toBe(String(Number.isFinite(expected) ? expected : -1));
      const used = last(result)
        .message.match(/\((.+)\)/)?.[1]
        ?.split(' + ')
        .map(Number);
      if (used) {
        expect(used.reduce((a, b) => a + b, 0)).toBe(amount);
        expect(used).toHaveLength(expected);
      }
    });
  });

  it('ignora moedas inválidas e limita o alvo', () => {
    expect(fact(coinChangeSteps([0, -2, 1.5], 4), 'resposta')).toBe('-1');
    expect(coinChangeSteps([1], 999).cells).toHaveLength(16);
    expect(coinChangeSteps([1], -5).cells).toEqual([0]);
  });
});

describe('visualizadores de árvore', () => {
  it('lê o formato por nível do LeetCode', () => {
    const nodes = parseTree('1, null, 2, 3');
    expect(nodes.map((n) => [n.value, n.parent, n.depth])).toEqual([
      [1, null, 0],
      [2, 0, 1],
      [3, 1, 2],
    ]);
    expect(nodes[0]).toMatchObject({ left: null, right: 1 });
    expect(nodes[1]).toMatchObject({ left: 2, right: null });
  });

  it('entrada vazia ou sem raiz vira árvore vazia', () => {
    for (const text of ['', 'null', 'null, 1'])
      for (const steps of [treeDfsSteps, treeBfsSteps])
        expect(last(steps(parseTree(text))).message).toMatch(/Árvore vazia/);
  });

  it('diâmetro e níveis concordam com a força bruta', () => {
    const neighbors = (nodes: TreeNode[], i: number) =>
      [nodes[i]!.left, nodes[i]!.right, nodes[i]!.parent].filter((x) => x !== null);
    const farthest = (nodes: TreeNode[], from: number) => {
      const dist = new Map([[from, 0]]);
      for (const i of dist.keys())
        for (const n of neighbors(nodes, i)) if (!dist.has(n)) dist.set(n, dist.get(i)! + 1);
      return Math.max(...dist.values());
    };
    times(40, () => {
      const text = [1, ...randomArray(20, 0, 9).map((v) => (v < 3 ? 'null' : v))].join(',');
      const nodes = parseTree(text);
      const diameter = Math.max(...nodes.map((_, i) => farthest(nodes, i)));
      expect(fact(treeDfsSteps(nodes), 'diâmetro')).toBe(String(diameter));
      const levels: number[][] = [];
      nodes.forEach((n) => (levels[n.depth] ??= []).push(n.value));
      expect(fact(treeBfsSteps(nodes), 'níveis')).toBe(
        levels.map((l) => `[${l.join(', ')}]`).join(' '),
      );
    });
  });
});

describe('visualizador: BFS em grade', () => {
  it('acha o menor caminho e destaca exatamente as células dele', () => {
    times(60, () => {
      const rows = 1 + rand(5);
      const cols = 1 + rand(6);
      const grid = Array.from({ length: rows }, () =>
        Array.from({ length: cols }, () => (rand(10) < 3 ? 1 : 0)),
      );
      grid[0]![0] = 0;
      grid[rows - 1]![cols - 1] = 0;
      // Relaxa as distâncias até estabilizar (Bellman-Ford), independente da BFS.
      const dist = grid.map((r) => r.map(() => Infinity));
      dist[0]![0] = 0;
      times(rows * cols, () =>
        grid.forEach((r, i) =>
          r.forEach((wall, j) => {
            if (wall) return;
            const around = [dist[i - 1]?.[j], dist[i + 1]?.[j], dist[i]![j - 1], dist[i]![j + 1]];
            dist[i]![j] = Math.min(dist[i]![j]!, ...around.map((d) => (d ?? Infinity) + 1));
          }),
        ),
      );
      const expected = dist[rows - 1]![cols - 1]!;
      const result = gridBfsSteps(grid);
      if (expected === Infinity) expect(last(result).message).toMatch(/não existe caminho/);
      else {
        expect(last(result).message).toContain(`com ${expected} passo`);
        expect(toned(result, 'found')).toHaveLength(expected + 1);
      }
    });
  });

  it('completa linhas curtas com parede e avisa quando a ponta está bloqueada', () => {
    expect(parseGrid('000 0 x')).toEqual([
      [0, 0, 0],
      [0, 1, 1],
    ]);
    expect(last(gridBfsSteps(parseGrid('000 0'))).message).toMatch(/precisam ser células livres/);
    expect(gridBfsSteps(parseGrid('')).steps).toHaveLength(1);
  });
});

describe('visualizador: LCS', () => {
  const brute = (a: string, b: string): number =>
    !a || !b
      ? 0
      : a[0] === b[0]
        ? 1 + brute(a.slice(1), b.slice(1))
        : Math.max(brute(a.slice(1), b), brute(a, b.slice(1)));

  it('concorda com a força bruta e destaca um caractere por posição', () => {
    const word = () =>
      randomArray(rand(7), 0, 2)
        .map((i) => 'abc'[i])
        .join('');
    times(50, () => {
      const [a, b] = [word(), word()];
      const result = lcsSteps(a, b);
      expect(fact(result, 'resposta')).toBe(String(brute(a, b)));
      expect(toned(result, 'found')).toHaveLength(brute(a, b));
    });
  });
});

describe('visualizador: inverter lista', () => {
  it('termina com todos os ponteiros invertidos', () => {
    times(20, () => {
      const values = randomArray(rand(8), 0, 9);
      const r = reverseListSteps(values);
      if (!values.length) return;
      expect(last(r).links).toEqual(values.map((_, i) => (i === 0 ? null : i - 1)));
      expect(last(r).pointers[values.length - 1]).toEqual(['head']);
    });
  });
});

describe('visualizador: k-ésimo maior', () => {
  it('concorda com a ordenação e mantém o heap válido em todo passo', () => {
    times(50, () => {
      const nums = randomArray(rand(10), -9, 9);
      const k = 1 + rand(5);
      const r = kthLargestSteps(nums, k);
      // Ao fim de cada número da entrada (último passo antes da entrada encolher).
      const settled = r.steps.filter(
        (s, i) => r.steps[i + 1]?.strip?.items.length !== s.strip?.items.length,
      );
      for (const step of settled) {
        const heap = step.values!.filter((v) => v !== '') as number[];
        heap.forEach(
          (v, i) => i > 0 && expect(heap[Math.floor((i - 1) / 2)]!).toBeLessThanOrEqual(v),
        );
      }
      const sorted = [...nums].sort((a, b) => b - a);
      if (nums.length >= k) expect(last(r).values![0]).toBe(sorted[k - 1]);
      else expect(last(r).message).toContain('não existe');
    });
  });
});

describe('visualizador: N rainhas', () => {
  it('chega a uma solução válida para 4, 5 e 6', () => {
    for (const n of [4, 5, 6]) {
      const r = nQueensSteps(n);
      const queens = last(r)
        .values!.map((v, i) => (v === 'Q' ? [Math.floor(i / n), i % n] : null))
        .filter((q): q is number[] => q !== null);
      expect(queens).toHaveLength(n);
      for (const [r1, c1] of queens)
        for (const [r2, c2] of queens)
          if (r1 !== r2) {
            expect(c1).not.toBe(c2);
            expect(Math.abs(c1! - c2!)).not.toBe(Math.abs(r1! - r2!));
          }
    }
    // A primeira solução de 4 rainhas, na ordem de busca, é [1, 3, 0, 2].
    expect(fact(nQueensSteps(4), 'backtracks')).not.toBe('0');
  });
});

describe('visualizador: two sum com hash map', () => {
  it('acha um par válido sempre que ele existe', () => {
    times(50, () => {
      const nums = randomArray(rand(9), -5, 9);
      const target = rand(15) - 5;
      const exists = nums.some((x, i) => nums.some((y, j) => i < j && x + y === target));
      const r = twoSumHashSteps(nums, target);
      const found = toned(r, 'found');
      expect(found.length === 2).toBe(exists);
      if (exists) expect(nums[found[0]!]! + nums[found[1]!]!).toBe(target);
    });
  });
});

describe('visualizador: jump game', () => {
  it('concorda com a programação dinâmica', () => {
    times(80, () => {
      const nums = randomArray(1 + rand(8), 0, 3);
      const ok = nums.map(() => false);
      ok[0] = true;
      nums.forEach((x, i) => {
        if (ok[i]) for (let j = i + 1; j <= i + x && j < nums.length; j++) ok[j] = true;
      });
      const msg = last(jumpGameSteps(nums)).message;
      expect(msg.includes('não dá')).toBe(!ok.at(-1));
    });
  });
});

describe('visualizador: mesclar intervalos', () => {
  it('concorda com a fusão de referência', () => {
    times(50, () => {
      const input = Array.from({ length: 1 + rand(6) }, (): [number, number] => {
        const a = rand(16);
        return [a, Math.min(15, a + rand(5))];
      });
      const ref: Array<[number, number]> = [];
      for (const [s, e] of [...input].sort((a, b) => a[0] - b[0])) {
        const top = ref.at(-1);
        if (top && s <= top[1]) top[1] = Math.max(top[1], e);
        else ref.push([s, e]);
      }
      expect(fact(mergeIntervalsSteps(input), 'resultado')).toBe(
        ref.map(([s, e]) => `[${s},${e}]`).join(' '),
      );
    });
  });

  it('lê pares em vários formatos', () => {
    expect(parseIntervals('[1,3],[6,2] 20-30')).toEqual([
      [1, 3],
      [2, 6],
      [15, 15],
    ]);
  });
});

describe('visualizador: espiral', () => {
  it('visita cada célula uma vez, na ordem da espiral', () => {
    for (let rows = 1; rows <= 6; rows++)
      for (let cols = 1; cols <= 6; cols++) {
        const grid = Array.from({ length: rows }, (_, r) =>
          Array.from({ length: cols }, (_, c) => r * cols + c + 1),
        );
        const ref: number[] = [];
        while (grid.length) {
          ref.push(...grid.shift()!);
          // gira o resto no sentido anti-horário
          const rotated = grid[0]?.map((_, c) => grid.map((row) => row[c]!)).reverse() ?? [];
          grid.splice(0, grid.length, ...rotated);
        }
        expect(last(spiralSteps(rows, cols)).strip!.items).toEqual(ref);
      }
  });
});

describe('visualizador: xor', () => {
  it('o acumulado é o XOR de todos', () => {
    times(30, () => {
      const nums = randomArray(1 + rand(7), 0, 127);
      expect(fact(singleNumberSteps(nums), 'xor')).toBe(String(nums.reduce((a, b) => a ^ b, 0)));
    });
  });
});

describe('visualizador: trie', () => {
  it('revela todos os nós e responde a busca', () => {
    const words = parseWords('cat, car, cart, dog, do, CAT');
    expect(words).toEqual(['cat', 'car', 'cart', 'dog', 'do']);
    const nodes = 1 + 3 + 1 + 1 + 3; // raiz, c-a-t, r, t, d-o-g
    const visible = (r: VizResult) =>
      Object.keys(r.steps.at(-1)!.tones).length -
      Object.values(r.steps.at(-1)!.tones).filter((t) => t === 'hidden').length;
    expect(trieSteps(words, '').cells).toHaveLength(nodes);
    expect(visible(trieSteps(words, ''))).toBeLessThanOrEqual(nodes);
    expect(fact(trieSteps(words, 'car'), 'busca')).toBe('palavra');
    expect(fact(trieSteps(words, 'ca'), 'busca')).toBe('só prefixo');
    expect(fact(trieSteps(words, 'cow'), 'busca')).toBe('não existe');
    expect(fact(trieSteps(words, ''), 'palavras')).toBe('5');
  });
});

describe('visualizador: union-find', () => {
  it('conta componentes e acusa só as arestas que fecham ciclo', () => {
    times(50, () => {
      const n = 2 + rand(8);
      const edges = parseEdges(randomArray(2 * rand(10), 0, n - 1).join(' '), 10);
      const r = unionFindSteps(edges);
      // Referência: componentes por DFS no grafo não dirigido.
      const size = edges.length ? Math.max(...edges.flat()) + 1 : 0;
      const adj = Array.from({ length: size }, () => [] as number[]);
      for (const [a, b] of edges) {
        adj[a]!.push(b);
        adj[b]!.push(a);
      }
      const seen = new Set<number>();
      let comps = 0;
      for (let i = 0; i < size; i++) {
        if (seen.has(i)) continue;
        comps++;
        const stack = [i];
        while (stack.length) {
          const u = stack.pop()!;
          if (seen.has(u)) continue;
          seen.add(u);
          stack.push(...adj[u]!);
        }
      }
      expect(fact(r, 'componentes')).toBe(String(comps));
      const redundant = r.steps.filter((s) => s.message.includes('redundante')).length;
      expect(redundant).toBe(edges.length - (size - comps));
    });
  });
});

describe('visualizador: ordenação topológica', () => {
  it('produz uma ordem válida ou detecta o ciclo', () => {
    times(50, () => {
      const edges = parseEdges(randomArray(2 * rand(10), 0, 1 + rand(7)).join(' '), 8);
      const r = topoSortSteps(edges);
      const msg = last(r).message;
      const order = (fact(r, 'ordem') ?? '').split(' → ').filter(Boolean).map(Number);
      const pos = new Map(order.map((v, i) => [v, i]));
      if (msg.includes('ciclo')) {
        expect(order.length).toBeLessThan(r.cells.length);
      } else if (edges.length) {
        expect(order).toHaveLength(r.cells.length);
        for (const [a, b] of edges) expect(pos.get(a)!).toBeLessThan(pos.get(b)!);
      }
    });
  });
});
