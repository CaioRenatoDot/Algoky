import { tonesFor, type CellValue, type VizResult, type VizStep } from './steps.ts';

/** Lê linhas de 0 (livre) e 1 (parede) separadas por espaço. Linhas curtas são completadas com parede. */
export function parseGrid(text: string, maxRows = 6, maxCols = 8): number[][] {
  const rows = text
    .split(/[\s,;|]+/)
    .map((r) => r.replace(/[^01]/g, '').slice(0, maxCols))
    .filter(Boolean)
    .slice(0, maxRows);
  const cols = Math.max(0, ...rows.map((r) => r.length));
  return rows.map((r) => [...r.padEnd(cols, '1')].map(Number));
}

const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

/** BFS em grade: menor caminho do canto superior esquerdo ao inferior direito. */
export function gridBfsSteps(grid: number[][]): VizResult {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const size = rows * cols;
  const layout = { type: 'grid', cols } as const;
  const target = size - 1;
  const isWall = (i: number) => grid[Math.floor(i / cols)]![i % cols] === 1;
  const name = (i: number) => `(${Math.floor(i / cols)}, ${i % cols})`;
  const cells: CellValue[] = Array.from({ length: size }, () => '');
  if (!size || isWall(0) || isWall(target)) {
    return {
      cells,
      layout,
      steps: [
        {
          pointers: {},
          tones: tonesFor(size, (i) => (isWall(i) ? 'wall' : undefined)),
          message: 'A origem e o destino precisam ser células livres (0).',
          facts: [],
        },
      ],
    };
  }

  const steps: VizStep[] = [];
  const dist = new Map<number, number>([[0, 0]]);
  const from = new Map<number, number>();
  const queue: number[] = [0];
  const pointers = { 0: ['A'], [target]: size === 1 ? ['A=B'] : ['B'] };
  const push = (active: number | null, message: string, path?: Set<number>) =>
    steps.push({
      pointers,
      tones: tonesFor(size, (i) => {
        if (isWall(i)) return 'wall';
        if (path) return path.has(i) ? 'found' : 'dim';
        if (i === active) return 'active';
        if (queue.includes(i)) return 'window';
        return dist.has(i) ? 'dim' : undefined;
      }),
      message,
      facts: [['visitadas', String(dist.size)]],
      values: cells.map((_, i) => dist.get(i) ?? ''),
      strip: { label: 'Fila (frente → fim)', items: queue.map(name) },
    });

  push(null, 'Menor caminho de A até B. Cada número é a distância até A, e a fila começa com A.');
  while (queue.length) {
    const cur = queue.shift()!;
    const d = dist.get(cur)!;
    if (cur === target) {
      const path = new Set([cur]);
      for (let p = from.get(cur); p !== undefined; p = from.get(p)) path.add(p);
      push(cur, `Chegamos a B com ${d} ${d === 1 ? 'passo' : 'passos'}: é o menor caminho.`, path);
      return { cells, steps, layout };
    }
    let added = 0;
    const r = Math.floor(cur / cols);
    const c = cur % cols;
    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
      const next = nr * cols + nc;
      if (isWall(next) || dist.has(next)) continue;
      dist.set(next, d + 1); // marca ao enfileirar
      from.set(next, cur);
      queue.push(next);
      added++;
    }
    push(
      cur,
      added
        ? `${name(cur)} sai da fila e ${added === 1 ? '1 vizinho novo entra' : `${added} vizinhos novos entram`} com distância ${d + 1}.`
        : `${name(cur)} sai da fila. Nenhum vizinho novo: são paredes ou já foram visitados.`,
    );
  }
  push(null, 'A fila esvaziou sem chegar a B: não existe caminho.');
  return { cells, steps, layout };
}

/** DP 2D: maior subsequência comum entre duas strings. */
export function lcsSteps(first: string, second: string, max = 7): VizResult {
  const a = [...first].slice(0, max);
  const b = [...second].slice(0, max);
  const cols = b.length + 1;
  const at = (i: number, j: number) => i * cols + j;
  const size = (a.length + 1) * cols;
  const dp: CellValue[] = Array.from({ length: size }, (_, i) =>
    i < cols || i % cols === 0 ? 0 : '',
  );
  const num = (i: number, j: number) => Number(dp[at(i, j)]);
  const steps: VizStep[] = [];

  steps.push({
    pointers: {},
    tones: tonesFor(size, (i) => (dp[i] === 0 ? 'found' : undefined)),
    message:
      'dp[i][j] é a maior subsequência comum entre os i primeiros caracteres da primeira string e os j primeiros da segunda. Com uma string vazia (∅), é 0.',
    facts: [],
    values: [...dp],
  });
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const match = a[i - 1] === b[j - 1];
      const up = num(i - 1, j);
      const left = num(i, j - 1);
      const value = match ? num(i - 1, j - 1) + 1 : Math.max(up, left);
      dp[at(i, j)] = value;
      const sources = match ? [at(i - 1, j - 1)] : [at(i - 1, j), at(i, j - 1)];
      steps.push({
        pointers: {},
        tones: tonesFor(size, (k) =>
          k === at(i, j) ? 'active' : sources.includes(k) ? 'window' : undefined,
        ),
        message: match
          ? `'${a[i - 1]}' = '${b[j - 1]}': diagonal + 1 = ${value}.`
          : `'${a[i - 1]}' e '${b[j - 1]}' são diferentes: o maior entre cima (${up}) e esquerda (${left}) = ${value}.`,
        facts: [['célula', `dp[${i}][${j}]`]],
        values: [...dp],
      });
    }
  }

  // Volta da última célula para recuperar os caracteres escolhidos.
  const path = new Set<number>();
  const chosen: string[] = [];
  for (let i = a.length, j = b.length; i > 0 && j > 0;) {
    if (a[i - 1] === b[j - 1]) {
      path.add(at(i, j));
      chosen.unshift(a[i - 1]!);
      i--;
      j--;
    } else if (num(i - 1, j) >= num(i, j - 1)) i--;
    else j--;
  }
  const answer = num(a.length, b.length);
  steps.push({
    pointers: {},
    tones: tonesFor(size, (k) => (path.has(k) ? 'found' : 'dim')),
    message: answer
      ? `Fim. A maior subsequência comum é "${chosen.join('')}", com tamanho ${answer}. As células em destaque são os caracteres escolhidos.`
      : 'Fim. As strings não têm nenhum caractere em comum.',
    facts: [['resposta', String(answer)]],
    values: [...dp],
  });
  return {
    cells: dp,
    steps,
    layout: { type: 'grid', cols, rowLabels: ['∅', ...a], colLabels: ['∅', ...b] },
  };
}
