/**
 * Geradores de passos para os visualizadores de algoritmos. Funções puras:
 * recebem a entrada e devolvem a sequência completa de estados para animar.
 */
export type CellTone =
  'default' | 'window' | 'dim' | 'found' | 'active' | 'wall' | 'bad' | 'muted' | 'hidden';
export type CellValue = string | number;

export interface VizStep {
  /** Rótulos de ponteiros por índice (ex.: { 0: ['L'], 6: ['R'] }). */
  pointers: Record<number, string[]>;
  tones: Record<number, CellTone>;
  message: string;
  /** Linhas de estado auxiliares (ex.: soma atual, melhor resposta). */
  facts: Array<[label: string, value: string]>;
  /** Valores das células neste passo, quando mudam ao longo da animação. */
  values?: CellValue[];
  /** Segunda linha alinhada às células (ex.: respostas parciais). */
  row?: { label: string; values: CellValue[] };
  /** Estrutura auxiliar: pilha, fila ou mapa, na ordem de exibição. */
  strip?: { label: string; items: CellValue[] };
  /** Na disposição em lista: o próximo de cada nó (índice) ou null. */
  links?: Array<number | null>;
}

export type VizLayout =
  | { type: 'row' }
  | { type: 'list' }
  | {
      type: 'grid';
      cols: number;
      rowLabels?: string[];
      colLabels?: string[];
      /** Células menores, para grades largas. */
      compact?: boolean;
    }
  | { type: 'tree'; nodes: Array<{ x: number; depth: number; parent: number | null }> }
  | {
      /** Grafo dirigido: x é a camada (coluna) e y a posição dentro dela. */
      type: 'graph';
      nodes: Array<{ x: number; y: number }>;
      edges: Array<[from: number, to: number]>;
    };

export interface VizResult {
  cells: CellValue[];
  steps: VizStep[];
  /** Disposição das células; sem layout, ficam em linha. */
  layout?: VizLayout;
}

export const tonesFor = (n: number, fn: (i: number) => CellTone | undefined) => {
  const out: Record<number, CellTone> = {};
  for (let i = 0; i < n; i++) {
    const t = fn(i);
    if (t) out[i] = t;
  }
  return out;
};

export const addPointer = (p: Record<number, string[]>, i: number, label: string) => {
  (p[i] ??= []).push(label);
  return p;
};

/** Two Pointers: par com soma alvo em array ordenado. */
export function twoPointerSteps(input: number[], target: number): VizResult {
  const nums = [...input].sort((a, b) => a - b);
  const steps: VizStep[] = [];
  let l = 0;
  let r = nums.length - 1;
  const outside = (i: number, lo: number, hi: number): CellTone | undefined =>
    i < lo || i > hi ? 'dim' : undefined;

  steps.push({
    pointers: addPointer(addPointer({}, l, 'L'), r, 'R'),
    tones: {},
    message: `Array ordenado. L começa na esquerda e R na direita. Procuramos soma = ${target}.`,
    facts: [['alvo', String(target)]],
  });

  while (l < r) {
    const sum = nums[l]! + nums[r]!;
    if (sum === target) {
      steps.push({
        pointers: addPointer(addPointer({}, l, 'L'), r, 'R'),
        tones: tonesFor(nums.length, (i) => (i === l || i === r ? 'found' : outside(i, l, r))),
        message: `${nums[l]} + ${nums[r]} = ${sum}. Encontramos o par nos índices ${l} e ${r}!`,
        facts: [
          ['soma', String(sum)],
          ['alvo', String(target)],
        ],
      });
      return { cells: nums, steps };
    }
    const moveLeft = sum < target;
    steps.push({
      pointers: addPointer(addPointer({}, l, 'L'), r, 'R'),
      tones: tonesFor(nums.length, (i) => (i === l || i === r ? 'active' : outside(i, l, r))),
      message: moveLeft
        ? `${nums[l]} + ${nums[r]} = ${sum} < ${target}: precisamos de uma soma maior, então L avança.`
        : `${nums[l]} + ${nums[r]} = ${sum} > ${target}: precisamos de uma soma menor, então R recua.`,
      facts: [
        ['soma', String(sum)],
        ['alvo', String(target)],
      ],
    });
    if (moveLeft) l++;
    else r--;
  }

  steps.push({
    pointers: l < nums.length ? addPointer({}, l, 'L=R') : {},
    tones: tonesFor(nums.length, () => 'dim'),
    message: `Os ponteiros se encontraram: não existe par com soma ${target}.`,
    facts: [['alvo', String(target)]],
  });
  return { cells: nums, steps };
}

/** Sliding Window: maior substring sem caracteres repetidos. */
export function slidingWindowSteps(s: string): VizResult {
  const chars = [...s];
  const steps: VizStep[] = [];
  const lastSeen = new Map<string, number>();
  let left = 0;
  let best = 0;
  let bestRange: [number, number] = [0, -1];
  const windowTones = (l: number, r: number, active?: number) =>
    tonesFor(chars.length, (i) =>
      i === active ? 'active' : i >= l && i <= r ? 'window' : i > r ? undefined : 'dim',
    );
  const facts = (l: number, r: number) =>
    [
      ['janela', `"${chars.slice(l, r + 1).join('')}"`],
      [
        'melhor',
        `${best}${best ? ` ("${chars.slice(bestRange[0], bestRange[1] + 1).join('')}")` : ''}`,
      ],
    ] as Array<[string, string]>;

  steps.push({
    pointers: chars.length ? addPointer({}, 0, 'L') : {},
    tones: {},
    message:
      'A janela [L, R] guarda uma substring sem repetições. R expande; L encolhe quando aparece uma repetição.',
    facts: [['melhor', '0']],
  });

  for (let right = 0; right < chars.length; right++) {
    const ch = chars[right]!;
    const seen = lastSeen.get(ch);
    if (seen !== undefined && seen >= left) {
      steps.push({
        pointers: addPointer(addPointer({}, left, 'L'), right, 'R'),
        tones: windowTones(left, right - 1, right),
        message: `'${ch}' já está na janela (índice ${seen}). L pula para ${seen + 1} para remover a repetição.`,
        facts: facts(left, right - 1),
      });
      left = seen + 1;
    }
    lastSeen.set(ch, right);
    const len = right - left + 1;
    const improved = len > best;
    if (improved) {
      best = len;
      bestRange = [left, right];
    }
    steps.push({
      pointers: addPointer(addPointer({}, left, 'L'), right, 'R'),
      tones: windowTones(left, right),
      message: improved
        ? `R inclui '${ch}'. A janela tem ${len} caracteres: novo recorde!`
        : `R inclui '${ch}'. Janela de ${len} caracteres (melhor continua ${best}).`,
      facts: facts(left, right),
    });
  }

  steps.push({
    pointers: {},
    tones: tonesFor(chars.length, (i) =>
      i >= bestRange[0] && i <= bestRange[1] ? 'found' : 'dim',
    ),
    message: `Fim. A maior substring sem repetições tem ${best} caracteres.`,
    facts: [['resposta', String(best)]],
  });
  return { cells: chars, steps };
}

/** Binary Search: busca de um valor em array ordenado. */
export function binarySearchSteps(input: number[], target: number): VizResult {
  const nums = [...input].sort((a, b) => a - b);
  const steps: VizStep[] = [];
  let lo = 0;
  let hi = nums.length - 1;
  const range = (i: number, a: number, b: number): CellTone | undefined =>
    i < a || i > b ? 'dim' : undefined;

  steps.push({
    pointers: nums.length ? addPointer(addPointer({}, lo, 'lo'), hi, 'hi') : {},
    tones: {},
    message: `Procuramos ${target}. O espaço de busca começa no array inteiro.`,
    facts: [
      ['alvo', String(target)],
      ['espaço', `${nums.length} elementos`],
    ],
  });

  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const v = nums[mid]!;
    const ptrs = addPointer(addPointer(addPointer({}, lo, 'lo'), hi, 'hi'), mid, 'mid');
    if (v === target) {
      steps.push({
        pointers: ptrs,
        tones: tonesFor(nums.length, (i) => (i === mid ? 'found' : range(i, lo, hi))),
        message: `nums[${mid}] = ${v}. Encontramos o alvo no índice ${mid}!`,
        facts: [
          ['alvo', String(target)],
          ['mid', String(mid)],
        ],
      });
      return { cells: nums, steps };
    }
    const goRight = v < target;
    steps.push({
      pointers: ptrs,
      tones: tonesFor(nums.length, (i) => (i === mid ? 'active' : range(i, lo, hi))),
      message: goRight
        ? `nums[${mid}] = ${v} < ${target}: o alvo só pode estar à direita. Descartamos a metade esquerda.`
        : `nums[${mid}] = ${v} > ${target}: o alvo só pode estar à esquerda. Descartamos a metade direita.`,
      facts: [
        ['alvo', String(target)],
        ['espaço', `${hi - lo + 1} → ${goRight ? hi - mid : mid - lo} elementos`],
      ],
    });
    if (goRight) lo = mid + 1;
    else hi = mid - 1;
  }

  steps.push({
    pointers: {},
    tones: tonesFor(nums.length, () => 'dim'),
    message: `O espaço de busca ficou vazio: ${target} não está no array. (lo = ${lo} seria a posição de inserção.)`,
    facts: [['alvo', String(target)]],
  });
  return { cells: nums, steps };
}

/** Monotonic Stack: próximo elemento maior de cada posição. */
export function nextGreaterSteps(nums: number[]): VizResult {
  const steps: VizStep[] = [];
  const result: CellValue[] = nums.map(() => '·');
  const stack: number[] = [];
  const push = (i: number | null, message: string, done = false) =>
    steps.push({
      pointers: i === null ? {} : addPointer({}, i, 'i'),
      tones: tonesFor(nums.length, (k) =>
        k === i
          ? 'active'
          : stack.includes(k)
            ? 'window'
            : result[k] !== '·'
              ? done && result[k] === -1
                ? 'dim'
                : 'found'
              : undefined,
      ),
      message,
      facts: [],
      row: { label: 'próximo maior', values: [...result] },
      strip: { label: 'Pilha (base → topo)', items: stack.map((k) => nums[k]!) },
    });

  push(null, 'A pilha guarda quem ainda espera um valor maior, em ordem decrescente.');
  nums.forEach((x, i) => {
    while (stack.length && nums[stack.at(-1)!]! < x) {
      const top = stack.pop()!;
      result[top] = x;
      push(i, `${x} > ${nums[top]}: ${x} é o próximo maior de ${nums[top]}, que sai da pilha.`);
    }
    const top = stack.at(-1);
    stack.push(i);
    push(
      i,
      top === undefined
        ? `Pilha vazia: ${x} entra e passa a esperar um valor maior.`
        : `${x} não é maior que o topo (${nums[top]}), então entra na pilha.`,
    );
  });
  const left = stack.splice(0);
  left.forEach((k) => (result[k] = -1));
  push(
    null,
    left.length
      ? `Fim. Quem sobrou na pilha (${left.map((k) => nums[k]).join(', ')}) não tem próximo maior: -1.`
      : 'Fim.',
    true,
  );
  return { cells: nums, steps };
}

/** Prefix Sum + hash map: quantidade de subarrays com soma k. */
export function prefixSumSteps(nums: number[], k: number): VizResult {
  const steps: VizStep[] = [];
  const count = new Map<number, number>([[0, 1]]);
  const prefixes: CellValue[] = nums.map(() => '·');
  let prefix = 0;
  let total = 0;
  const extras = () => ({
    row: { label: 'prefixo', values: [...prefixes] },
    strip: { label: 'Mapa (prefixo × vezes)', items: [...count].map(([p, c]) => `${p} ×${c}`) },
  });

  steps.push({
    pointers: {},
    tones: {},
    message: `Contamos os subarrays com soma ${k}. O mapa começa com o prefixo 0 visto uma vez (nenhum elemento).`,
    facts: [
      ['k', String(k)],
      ['total', '0'],
    ],
    ...extras(),
  });
  nums.forEach((x, i) => {
    prefix += x;
    prefixes[i] = prefix;
    const need = prefix - k;
    const found = count.get(need) ?? 0;
    total += found;
    count.set(prefix, (count.get(prefix) ?? 0) + 1);
    steps.push({
      pointers: addPointer({}, i, 'i'),
      tones: tonesFor(nums.length, (j) => (j === i ? 'active' : j < i ? 'window' : undefined)),
      message: found
        ? `Prefixo ${prefix}. Já vimos ${need} (= ${prefix} - ${k}) ${found === 1 ? '1 vez' : `${found} vezes`}: ${found === 1 ? 'mais 1 subarray termina aqui' : `mais ${found} subarrays terminam aqui`}.`
        : `Prefixo ${prefix}. Ainda não vimos ${need} (= ${prefix} - ${k}): nenhum subarray com soma ${k} termina aqui.`,
      facts: [
        ['procurado', String(need)],
        ['total', String(total)],
      ],
      ...extras(),
    });
  });
  steps.push({
    pointers: {},
    tones: tonesFor(nums.length, () => 'dim'),
    message: `Fim. Subarrays com soma ${k}: ${total}.`,
    facts: [['resposta', String(total)]],
    ...extras(),
  });
  return { cells: nums, steps };
}

/** DP 1D: menor número de moedas para cada valor de 0 até o alvo. */
export function coinChangeSteps(input: number[], target: number): VizResult {
  const coins = [...new Set(input.filter((c) => Number.isInteger(c) && c > 0))].sort(
    (a, b) => a - b,
  );
  const amount = Math.min(15, Math.max(0, Math.trunc(target)));
  const dp: number[] = [0, ...new Array<number>(amount).fill(Infinity)];
  const show = () => dp.map((v) => (Number.isFinite(v) ? v : '∞'));
  const steps: VizStep[] = [];
  const facts: VizStep['facts'] = [['moedas', coins.join(', ') || 'nenhuma']];

  steps.push({
    pointers: {},
    tones: { 0: 'found' },
    message: 'dp[v] é o menor número de moedas para formar v. Caso base: dp[0] = 0.',
    facts,
    values: show(),
  });
  for (let v = 1; v <= amount; v++) {
    const usable = coins.filter((c) => c <= v);
    let from: number | undefined;
    for (const c of usable) {
      if (dp[v - c]! + 1 < dp[v]!) {
        dp[v] = dp[v - c]! + 1;
        from = c;
      }
    }
    const pointers = addPointer({}, v, 'v');
    usable.forEach((c) => addPointer(pointers, v - c, `-${c}`));
    steps.push({
      pointers,
      tones: tonesFor(dp.length, (i) =>
        i === v ? 'active' : usable.some((c) => v - c === i) ? 'window' : undefined,
      ),
      message:
        from === undefined
          ? `Nenhuma moeda leva a um valor já alcançável: dp[${v}] continua ∞.`
          : `A melhor opção é a moeda ${from}: dp[${v}] = dp[${v - from}] + 1 = ${dp[v]}.`,
      facts,
      values: show(),
    });
  }
  const answer = Number.isFinite(dp[amount]) ? dp[amount]! : -1;
  // Refaz as escolhas para mostrar quais moedas formam a resposta.
  const used: number[] = [];
  if (answer > 0) {
    for (let v = amount; v > 0;) {
      const c = coins.find((coin) => coin <= v && dp[v - coin] === dp[v]! - 1)!;
      used.push(c);
      v -= c;
    }
  }
  steps.push({
    pointers: {},
    tones: tonesFor(dp.length, (i) => (i === amount && answer >= 0 ? 'found' : 'dim')),
    message:
      answer < 0
        ? `Fim. Não dá para formar ${amount} com essas moedas: a resposta é -1.`
        : `Fim. Mínimo de moedas para ${amount}: ${answer}${used.length ? ` (${used.join(' + ')})` : ''}.`,
    facts: [['resposta', String(answer)]],
    values: show(),
  });
  return { cells: show(), steps };
}

/** Converte "1, 3, 5" em números, ignorando lixo; limita o tamanho para caber na tela. */
export function parseNumbers(text: string, max = 16): number[] {
  return text
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map((t) => Number(t))
    .filter((n) => Number.isFinite(n) && Math.abs(n) < 1000)
    .slice(0, max);
}
