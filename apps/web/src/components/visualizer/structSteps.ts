import { addPointer, tonesFor, type CellValue, type VizResult, type VizStep } from './steps.ts';

/** Linked List: inverter a lista com prev, curr e next. */
export function reverseListSteps(values: number[]): VizResult {
  const n = values.length;
  const layout = { type: 'list' } as const;
  if (!n) {
    return {
      cells: [],
      layout,
      steps: [{ pointers: {}, tones: {}, message: 'Lista vazia: já está invertida.', facts: [] }],
    };
  }
  const links: Array<number | null> = values.map((_, i) => (i + 1 < n ? i + 1 : null));
  const steps: VizStep[] = [];
  const name = (i: number | null) => (i === null ? 'null' : String(values[i]));
  const push = (
    prev: number | null,
    curr: number | null,
    next: number | null,
    message: string,
    done = false,
  ) => {
    const pointers: Record<number, string[]> = {};
    if (prev !== null) addPointer(pointers, prev, done ? 'head' : 'prev');
    if (curr !== null) addPointer(pointers, curr, 'curr');
    if (next !== null && next !== curr) addPointer(pointers, next, 'next');
    steps.push({
      pointers,
      tones: tonesFor(n, (i) =>
        done ? 'found' : i === curr ? 'active' : prev !== null && i <= prev ? 'window' : undefined,
      ),
      links: [...links],
      message,
      facts: [
        ['prev', name(prev)],
        ['curr', name(curr)],
      ],
    });
  };

  push(
    null,
    0,
    null,
    'Começamos com prev = null e curr na cabeça. A cada passo, um nó passa a apontar para trás.',
  );
  let prev: number | null = null;
  let curr: number | null = 0;
  while (curr !== null) {
    const next: number | null = links[curr]!;
    push(
      prev,
      curr,
      next,
      `Guarda next = ${name(next)} antes de mexer no ponteiro de ${name(curr)}.`,
    );
    links[curr] = prev;
    push(
      prev,
      curr,
      next,
      `${name(curr)}.next = prev: agora ${name(curr)} aponta para ${name(prev)}.`,
    );
    prev = curr;
    curr = next;
    push(
      prev,
      curr,
      null,
      curr === null
        ? `prev avança para ${name(prev)} e curr chega em null: fim da lista.`
        : `prev avança para ${name(prev)} e curr para ${name(curr)}.`,
    );
  }
  push(prev, null, null, `Pronto: a nova cabeça é ${name(prev)}. Tempo O(n), espaço O(1).`, true);
  return { cells: values, layout, steps };
}

/** Posições de uma árvore binária completa guardada em array (filhos 2i+1 e 2i+2). */
function heapLayout(size: number) {
  const x: number[] = [];
  const depth: number[] = [];
  let next = 0;
  const visit = (i: number, d: number) => {
    if (i >= size) return;
    visit(2 * i + 1, d + 1);
    x[i] = next++;
    depth[i] = d;
    visit(2 * i + 2, d + 1);
  };
  visit(0, 0);
  return {
    type: 'tree' as const,
    nodes: Array.from({ length: size }, (_, i) => ({
      x: x[i]!,
      depth: depth[i]!,
      parent: i === 0 ? null : Math.floor((i - 1) / 2),
    })),
  };
}

/** Heap: k-ésimo maior elemento com um min-heap de tamanho k. */
export function kthLargestSteps(nums: number[], kInput: number): VizResult {
  const k = Math.max(1, Math.min(7, Math.trunc(kInput) || 1));
  const layout = heapLayout(k);
  const heap: number[] = [];
  const steps: VizStep[] = [];
  const values = (): CellValue[] => Array.from({ length: k }, (_, i) => heap[i] ?? '');
  const push = (message: string, rest: number, active: number[] = [], found = false) =>
    steps.push({
      pointers: heap.length ? { 0: ['topo'] } : {},
      tones: tonesFor(k, (i) =>
        i >= heap.length
          ? 'dim'
          : active.includes(i)
            ? 'active'
            : found && i === 0
              ? 'found'
              : undefined,
      ),
      values: values(),
      message,
      facts: [
        ['k', String(k)],
        ['tamanho do heap', String(heap.length)],
      ],
      strip: { label: 'Entrada restante', items: nums.slice(rest) },
    });
  const swap = (a: number, b: number) => ([heap[a], heap[b]] = [heap[b]!, heap[a]!]);

  push(
    `Guardamos os ${k} maiores vistos até agora num min-heap: o topo é o menor deles, ou seja, o candidato a k-ésimo maior.`,
    0,
  );
  nums.forEach((x, idx) => {
    const rest = idx + 1;
    if (heap.length < k) {
      heap.push(x);
      let i = heap.length - 1;
      push(`O heap ainda não tem ${k} elementos: ${x} entra no fim.`, rest, [i]);
      while (i > 0) {
        const parent = Math.floor((i - 1) / 2);
        if (heap[parent]! <= heap[i]!) break;
        swap(i, parent);
        push(`${heap[parent]} é menor que o pai ${heap[i]}: sobe uma posição.`, rest, [parent, i]);
        i = parent;
      }
      return;
    }
    if (x <= heap[0]!) {
      push(`${x} ≤ topo (${heap[0]}): não está entre os ${k} maiores, descarta.`, rest, [0]);
      return;
    }
    const old = heap[0]!;
    heap[0] = x;
    push(
      `${x} > topo (${old}): substitui o topo, que deixa de estar entre os ${k} maiores.`,
      rest,
      [0],
    );
    let i = 0;
    for (;;) {
      const l = 2 * i + 1;
      const r = l + 1;
      let small = i;
      if (l < heap.length && heap[l]! < heap[small]!) small = l;
      if (r < heap.length && heap[r]! < heap[small]!) small = r;
      if (small === i) break;
      swap(i, small);
      push(
        `${heap[small]} é maior que o filho ${heap[i]}: desce trocando com o menor filho.`,
        rest,
        [i, small],
      );
      i = small;
    }
  });

  if (heap.length < k) push(`Só há ${heap.length} números: não existe ${k}º maior.`, nums.length);
  else
    push(
      `Fim da entrada: o topo, ${heap[0]}, é o ${k}º maior. Tempo O(n log k), espaço O(k).`,
      nums.length,
      [],
      true,
    );
  return { cells: values(), layout, steps };
}

/** Backtracking: N rainhas, até achar a primeira solução. */
export function nQueensSteps(nInput: number): VizResult {
  const n = Math.max(4, Math.min(6, Math.trunc(nInput) || 4));
  const size = n * n;
  const layout = {
    type: 'grid' as const,
    cols: n,
    rowLabels: Array.from({ length: n }, (_, i) => String(i)),
    colLabels: Array.from({ length: n }, (_, i) => String(i)),
  };
  const queens: number[] = []; // coluna da rainha em cada linha já resolvida
  const steps: VizStep[] = [];
  let backtracks = 0;
  const at = (r: number, c: number) => r * n + c;
  const attacked = (r: number, c: number) =>
    queens.some((qc, qr) => qc === c || Math.abs(qc - c) === r - qr);
  const values = (bad: number[] = []) => {
    const v: CellValue[] = Array.from({ length: size }, () => '');
    bad.forEach((i) => (v[i] = '×'));
    queens.forEach((c, r) => (v[at(r, c)] = 'Q'));
    return v;
  };
  const push = (message: string, active: number | null, bad: number[] = []) =>
    steps.push({
      pointers: {},
      tones: tonesFor(size, (i) => {
        const r = Math.floor(i / n);
        const c = i % n;
        if (i === active) return 'active';
        if (bad.includes(i)) return 'bad';
        return queens[r] === c ? 'found' : undefined;
      }),
      values: values(bad),
      message,
      facts: [
        ['rainhas', `${queens.length}/${n}`],
        ['backtracks', String(backtracks)],
      ],
    });

  push(
    `Uma rainha por linha. Em cada linha, tentamos a primeira coluna que nenhuma rainha ataca; se não houver, voltamos.`,
    null,
  );
  let start = 0;
  while (queens.length < n) {
    const r = queens.length;
    const cols = Array.from({ length: n - start }, (_, i) => start + i);
    const free = cols.find((c) => !attacked(r, c));
    const blocked = cols.filter((c) => free === undefined || c < free).map((c) => at(r, c));
    if (free !== undefined) {
      queens.push(free);
      push(
        blocked.length
          ? `Linha ${r}: ${plural(blocked.length)} sob ataque. A coluna ${free} está livre: coloca a rainha.`
          : `Linha ${r}: coluna ${free} está livre, coloca a rainha.`,
        at(r, free),
        blocked,
      );
      start = 0;
      continue;
    }
    if (r === 0) break; // sem solução (não acontece para n ≥ 4)
    const prevCol = queens.pop()!;
    backtracks++;
    push(
      `Linha ${r}: ${cols.length ? 'todas as colunas restantes estão sob ataque' : 'não sobrou coluna para tentar'}. Backtrack: tira a rainha da linha ${r - 1} e tenta a coluna seguinte.`,
      at(r - 1, prevCol),
      blocked,
    );
    start = prevCol + 1;
  }
  push(`Solução encontrada com ${n} rainhas e ${backtracks} backtracks.`, null);
  return { cells: values(), layout, steps };
}

const plural = (n: number) => (n === 1 ? '1 coluna está' : `${n} colunas estão`);
