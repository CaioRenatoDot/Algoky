import { addPointer, tonesFor, type CellValue, type VizResult, type VizStep } from './steps.ts';

/** Arrays & Hashing: Two Sum com um mapa valor → índice. */
export function twoSumHashSteps(nums: number[], target: number): VizResult {
  const seen = new Map<number, number>();
  const steps: VizStep[] = [];
  const strip = () => ({
    label: 'Mapa (valor → índice)',
    items: [...seen].map(([v, i]) => `${v} → ${i}`),
  });
  steps.push({
    pointers: {},
    tones: {},
    message: `Para cada número, procuramos no mapa o complemento (alvo − número). Uma passada só: O(n).`,
    facts: [['alvo', String(target)]],
    strip: strip(),
  });
  for (let i = 0; i < nums.length; i++) {
    const x = nums[i]!;
    const need = target - x;
    const j = seen.get(need);
    if (j !== undefined) {
      steps.push({
        pointers: addPointer(addPointer({}, j, 'j'), i, 'i'),
        tones: tonesFor(nums.length, (k) =>
          k === i || k === j ? 'found' : k < i ? 'dim' : undefined,
        ),
        message: `O complemento ${need} está no mapa, no índice ${j}: ${nums[j]} + ${x} = ${target}. Resposta [${j}, ${i}].`,
        facts: [
          ['complemento', String(need)],
          ['alvo', String(target)],
        ],
        strip: strip(),
      });
      return { cells: nums, steps };
    }
    seen.set(x, i);
    steps.push({
      pointers: addPointer({}, i, 'i'),
      tones: tonesFor(nums.length, (k) => (k === i ? 'active' : k < i ? 'dim' : undefined)),
      message: `Complemento ${need} não está no mapa. Guarda ${x} → ${i} para os próximos.`,
      facts: [
        ['complemento', String(need)],
        ['alvo', String(target)],
      ],
      strip: strip(),
    });
  }
  steps.push({
    pointers: {},
    tones: tonesFor(nums.length, () => 'dim'),
    message: `Nenhum par soma ${target}.`,
    facts: [['alvo', String(target)]],
    strip: strip(),
  });
  return { cells: nums, steps };
}

/** Greedy: Jump Game, guardando só o alcance máximo. */
export function jumpGameSteps(nums: number[]): VizResult {
  const n = nums.length;
  const steps: VizStep[] = [];
  const last = n - 1;
  let reach = 0;
  const facts = () => [['alcance', String(reach)] as [string, string]];
  steps.push({
    pointers: n ? addPointer({}, 0, 'i') : {},
    tones: {},
    message: 'Guardamos só o índice mais distante alcançável. Se i passar dele, travamos.',
    facts: facts(),
  });
  for (let i = 0; i < n; i++) {
    if (i > reach) {
      steps.push({
        pointers: addPointer({}, i, 'i'),
        tones: tonesFor(n, (k) => (k === i ? 'bad' : k <= reach ? 'dim' : undefined)),
        message: `O índice ${i} está além do alcance (${reach}): não dá para chegar ao fim.`,
        facts: facts(),
      });
      return { cells: nums, steps };
    }
    const before = reach;
    reach = Math.max(reach, i + nums[i]!);
    const done = reach >= last;
    steps.push({
      pointers: addPointer({}, i, 'i'),
      tones: tonesFor(n, (k) =>
        k === i
          ? 'active'
          : k < i
            ? 'dim'
            : k <= reach
              ? done && k === last
                ? 'found'
                : 'window'
              : undefined,
      ),
      message:
        reach > before
          ? `De ${i} pulamos até ${i} + ${nums[i]} = ${i + nums[i]!}: o alcance sobe para ${reach}.`
          : `De ${i} chegamos só até ${i + nums[i]!}: o alcance continua ${reach}.`,
      facts: facts(),
    });
    if (done) {
      steps.push({
        pointers: addPointer({}, last, 'fim'),
        tones: tonesFor(n, (k) => (k === last ? 'found' : 'dim')),
        message: `O alcance (${reach}) cobre o último índice (${last}): dá para chegar. Tempo O(n), espaço O(1).`,
        facts: facts(),
      });
      return { cells: nums, steps };
    }
  }
  return { cells: nums, steps };
}

export type Interval = [number, number];

/** Lê pares de inteiros de 0 a 15 ("1-3, 2-6" ou "[1,3],[2,6]"); até 6 intervalos. */
export function parseIntervals(text: string): Interval[] {
  const nums = (text.match(/\d+/g) ?? []).map((t) => Math.min(15, Number(t)));
  const out: Interval[] = [];
  for (let i = 0; i + 1 < nums.length && out.length < 6; i += 2) {
    const [a, b] = [nums[i]!, nums[i + 1]!];
    out.push(a <= b ? [a, b] : [b, a]);
  }
  return out;
}

/** Intervals: mesclar intervalos sobrepostos depois de ordenar pelo início. */
export function mergeIntervalsSteps(input: Interval[]): VizResult {
  const sorted = [...input].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const n = sorted.length;
  const lo = n ? Math.min(...sorted.map((x) => x[0])) : 0;
  const hi = n ? Math.max(...sorted.map((x) => x[1])) : 0;
  const cols = hi - lo + 1;
  const show = (x: Interval) => `[${x[0]},${x[1]}]`;
  const layout = {
    type: 'grid' as const,
    cols,
    compact: true,
    rowLabels: [...sorted.map(show), 'fusão'],
    colLabels: Array.from({ length: cols }, (_, i) => String(lo + i)),
  };
  const cells: CellValue[] = Array.from({ length: (n + 1) * cols }, () => '');
  if (!n) {
    return {
      cells,
      layout: { ...layout, rowLabels: ['fusão'] },
      steps: [{ pointers: {}, tones: {}, message: 'Nenhum intervalo para mesclar.', facts: [] }],
    };
  }
  const merged: Interval[] = [];
  let current: Interval | null = null;
  const steps: VizStep[] = [];
  const covers = (x: Interval, c: number) => lo + c >= x[0] && lo + c <= x[1];
  const push = (active: number | null, message: string) =>
    steps.push({
      pointers: {},
      tones: tonesFor(cells.length, (i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        if (r < n) {
          if (!covers(sorted[r]!, c)) return undefined;
          return r === active ? 'active' : active !== null && r < active ? 'muted' : 'window';
        }
        if (current && covers(current, c)) return 'active';
        return merged.some((m) => covers(m, c)) ? 'found' : undefined;
      }),
      message,
      facts: [['resultado', [...merged, ...(current ? [current] : [])].map(show).join(' ') || '—']],
    });

  push(
    null,
    'Ordenamos pelo início. Assim, só o último intervalo mesclado pode se sobrepor ao próximo.',
  );
  for (let r = 0; r < n; r++) {
    const x = sorted[r]!;
    const open: Interval | null = current;
    if (!open) {
      current = [x[0], x[1]];
      push(r, `${show(x)} abre o primeiro bloco.`);
    } else if (x[0] <= open[1]) {
      if (x[1] > open[1]) {
        current = [open[0], x[1]];
        push(
          r,
          `${show(x)} começa em ${x[0]} ≤ ${open[1]} (fim do bloco): sobrepõe, o bloco cresce para ${show(current)}.`,
        );
      } else push(r, `${show(x)} cabe dentro do bloco ${show(open)}: nada muda.`);
    } else {
      merged.push(open);
      current = [x[0], x[1]];
      push(r, `${show(x)} começa depois de ${open[1]}: fecha ${show(open)} e abre um bloco novo.`);
    }
  }
  if (current) merged.push(current);
  current = null;
  push(null, `Resultado: ${merged.map(show).join(', ')}. Tempo O(n log n) pela ordenação.`);
  return { cells, layout, steps };
}

/** Matrix: percorrer em espiral, encolhendo as quatro bordas. */
export function spiralSteps(rowsInput: number, colsInput: number): VizResult {
  const rows = Math.max(1, Math.min(6, Math.trunc(rowsInput) || 1));
  const cols = Math.max(1, Math.min(6, Math.trunc(colsInput) || 1));
  const at = (r: number, c: number) => r * cols + c;
  const cells: CellValue[] = Array.from({ length: rows * cols }, (_, i) => i + 1);
  const layout = { type: 'grid' as const, cols };
  const order: number[] = [];
  const steps: VizStep[] = [];
  let top = 0;
  let bottom = rows - 1;
  let left = 0;
  let right = cols - 1;
  const push = (segment: number[], message: string) =>
    steps.push({
      pointers: {},
      tones: tonesFor(cells.length, (i) =>
        segment.includes(i) ? 'active' : order.includes(i) ? 'found' : undefined,
      ),
      message,
      facts: [
        ['top', String(top)],
        ['bottom', String(bottom)],
        ['left', String(left)],
        ['right', String(right)],
      ],
      strip: { label: 'Saída', items: order.map((i) => cells[i]!) },
    });

  push(
    [],
    'Quatro bordas (top, bottom, left, right). Cada volta percorre um lado e encolhe aquela borda.',
  );
  const walk = (segment: number[], message: string) => {
    if (!segment.length) return;
    order.push(...segment);
    push(segment, message);
  };
  const range = (from: number, to: number) =>
    Array.from({ length: Math.abs(to - from) + 1 }, (_, i) => (from <= to ? from + i : from - i));
  while (top <= bottom && left <= right) {
    const row = top++;
    walk(
      range(left, right).map((c) => at(row, c)),
      `Linha de cima (${row}), da esquerda para a direita. Depois, top++.`,
    );
    const col = right--;
    if (top <= bottom)
      walk(
        range(top, bottom).map((r) => at(r, col)),
        `Coluna da direita (${col}), de cima para baixo. Depois, right--.`,
      );
    if (top <= bottom && left <= right) {
      const r = bottom--;
      walk(
        range(right, left).map((c) => at(r, c)),
        `Linha de baixo (${r}), da direita para a esquerda. Depois, bottom--.`,
      );
    }
    if (left <= right && top <= bottom) {
      const c = left++;
      walk(
        range(bottom, top).map((r) => at(r, c)),
        `Coluna da esquerda (${c}), de baixo para cima. Depois, left++.`,
      );
    }
  }
  push(
    [],
    `As bordas se cruzaram: todos os ${cells.length} elementos foram visitados. Tempo O(m·n).`,
  );
  return { cells, layout, steps };
}

/** Bit Manipulation: o número sem par via XOR, bit a bit. */
export function singleNumberSteps(input: number[]): VizResult {
  const nums = input.filter((x) => Number.isInteger(x) && x >= 0 && x < 128).slice(0, 7);
  const bits = Math.max(3, ...nums.map((x) => x.toString(2).length));
  const toBits = (x: number) => [...x.toString(2).padStart(bits, '0')];
  const rows = nums.length + 1;
  const layout = {
    type: 'grid' as const,
    cols: bits,
    rowLabels: [...nums.map(String), 'xor'],
    colLabels: Array.from({ length: bits }, (_, i) => String(2 ** (bits - 1 - i))),
  };
  const steps: VizStep[] = [];
  let acc = 0;
  const values = () => [...nums.flatMap(toBits), ...toBits(acc)];
  const push = (active: number | null, message: string, done = false) => {
    const v = values();
    steps.push({
      pointers: {},
      tones: tonesFor(rows * bits, (i) => {
        const r = Math.floor(i / bits);
        if (r === nums.length) return v[i] === '1' ? (done ? 'found' : 'active') : undefined;
        if (r === active) return v[i] === '1' ? 'window' : undefined;
        return active !== null && r < active ? 'dim' : undefined;
      }),
      values: v,
      message,
      facts: [['xor', String(acc)]],
    });
  };
  push(
    null,
    'x ^ x = 0 e x ^ 0 = x: os pares se anulam bit a bit e só sobra o número que aparece uma vez.',
  );
  nums.forEach((x, r) => {
    const before = acc;
    acc ^= x;
    push(r, `${before} ^ ${x} = ${acc}: cada bit 1 de ${x} inverte o bit do acumulado.`);
  });
  push(
    null,
    nums.length
      ? `Sobrou ${acc}: é o número sem par. Tempo O(n), espaço O(1).`
      : 'Digite números de 0 a 127.',
    true,
  );
  return { cells: values(), layout, steps };
}
