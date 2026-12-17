import { tonesFor, type CellTone, type CellValue, type VizResult, type VizStep } from './steps.ts';

const MAX_WORDS = 5;
const MAX_WORD = 5;

/** Palavras de a–z, sem repetição: até 5, com até 5 letras cada. */
export function parseWords(text: string): string[] {
  const words = text
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter(Boolean)
    .map((w) => w.slice(0, MAX_WORD));
  return [...new Set(words)].slice(0, MAX_WORDS);
}

interface TrieNode {
  char: string;
  parent: number | null;
  depth: number;
  children: Map<string, number>;
  end: boolean;
}

/** Trie: inserir palavras letra a letra e depois buscar um prefixo. */
export function trieSteps(words: string[], queryInput: string): VizResult {
  const query = queryInput
    .toLowerCase()
    .replace(/[^a-z]/g, '')
    .slice(0, MAX_WORD);
  // Monta a trie inteira primeiro para fixar as posições; os nós aparecem conforme são criados.
  const nodes: TrieNode[] = [{ char: '', parent: null, depth: 0, children: new Map(), end: false }];
  for (const w of words) {
    let cur = 0;
    for (const ch of w) {
      let next = nodes[cur]!.children.get(ch);
      if (next === undefined) {
        next = nodes.length;
        nodes.push({
          char: ch,
          parent: cur,
          depth: nodes[cur]!.depth + 1,
          children: new Map(),
          end: false,
        });
        nodes[cur]!.children.set(ch, next);
      }
      cur = next;
    }
  }
  // Folhas recebem colunas em sequência; cada nó interno fica no meio dos filhos.
  const x: number[] = [];
  let leaf = 0;
  const place = (i: number): number => {
    const kids = [...nodes[i]!.children.values()];
    if (!kids.length) return (x[i] = leaf++);
    const xs = kids.map(place);
    return (x[i] = (xs[0]! + xs.at(-1)!) / 2);
  };
  place(0);
  const layout = {
    type: 'tree' as const,
    nodes: nodes.map((n, i) => ({ x: x[i]!, depth: n.depth, parent: n.parent })),
  };
  const cells: CellValue[] = nodes.map((n) => n.char || '•');

  const visible = new Set([0]);
  const ends = new Set<number>();
  const steps: VizStep[] = [];
  const push = (
    message: string,
    path: number[],
    tone: CellTone = 'active',
    extra: Array<[string, string]> = [],
  ) =>
    steps.push({
      pointers: { 0: ['raiz'] },
      tones: tonesFor(nodes.length, (i) => {
        if (!visible.has(i)) return 'hidden';
        if (i === path.at(-1)) return tone;
        if (path.includes(i)) return 'found';
        return ends.has(i) ? 'window' : undefined;
      }),
      message,
      facts: [['nós', String(visible.size)], ['palavras', String(ends.size)], ...extra],
    });

  push(
    'Cada nó é uma letra; o caminho da raiz até um nó forma um prefixo. Nós destacados marcam o fim de uma palavra.',
    [],
  );
  for (const w of words) {
    let cur = 0;
    const path = [0];
    for (const ch of w) {
      const next = nodes[cur]!.children.get(ch)!;
      const created = !visible.has(next);
      visible.add(next);
      path.push(next);
      cur = next;
      push(
        created
          ? `"${w}": não há filho '${ch}', então criamos o nó.`
          : `"${w}": o filho '${ch}' já existe, só descemos. Prefixo compartilhado!`,
        [...path],
      );
    }
    ends.add(cur);
    push(`"${w}" termina aqui: marcamos o nó como fim de palavra.`, [...path], 'found');
  }

  if (query) {
    let cur = 0;
    const path = [0];
    for (const ch of query) {
      const next = nodes[cur]!.children.get(ch);
      if (next === undefined) {
        push(
          `Busca "${query}": não há filho '${ch}' depois de "${query.slice(0, path.length - 1)}". Não existe.`,
          [...path],
          'bad',
          [['busca', 'não existe']],
        );
        return { cells, layout, steps };
      }
      path.push(next);
      cur = next;
      push(`Busca "${query}": desce por '${ch}'.`, [...path]);
    }
    const isWord = ends.has(cur);
    push(
      isWord
        ? `"${query}" está na trie como palavra. Busca em O(tamanho da palavra), não importa quantas palavras existam.`
        : `"${query}" é prefixo de alguma palavra, mas não é uma palavra inserida.`,
      path,
      'found',
      [['busca', isWord ? 'palavra' : 'só prefixo']],
    );
  }
  return { cells, layout, steps };
}

export type Edge = [number, number];

/** Lê pares de nós de 0 a `max - 1` ("0-1, 1 2"). */
export function parseEdges(text: string, max: number, limit = 10): Edge[] {
  const nums = (text.match(/\d+/g) ?? []).map(Number);
  const out: Edge[] = [];
  for (let i = 0; i + 1 < nums.length && out.length < limit; i += 2) {
    const [a, b] = [nums[i]!, nums[i + 1]!];
    if (a < max && b < max && a !== b) out.push([a, b]);
  }
  return out;
}

/** Union-Find: une as arestas uma a uma e acusa a que fecha um ciclo. */
export function unionFindSteps(edges: Edge[]): VizResult {
  const n = edges.length ? Math.max(...edges.flat()) + 1 : 0;
  const cells: CellValue[] = Array.from({ length: n }, (_, i) => i);
  const parent = cells.map((_, i) => i);
  const size = parent.map(() => 1);
  let components = n;
  const steps: VizStep[] = [];
  const show = (e: Edge) => `${e[0]}-${e[1]}`;
  const push = (message: string, tones: Record<number, CellTone>, rest: number) =>
    steps.push({
      pointers: {},
      tones,
      message,
      facts: [['componentes', String(components)]],
      row: { label: 'pai', values: [...parent] },
      strip: { label: 'Arestas restantes', items: edges.slice(rest).map(show) },
    });
  const pathTo = (x: number) => {
    const path = [x];
    while (parent[path.at(-1)!] !== path.at(-1)) path.push(parent[path.at(-1)!]!);
    return path;
  };

  push('Cada nó começa como raiz do próprio conjunto (pai = ele mesmo).', {}, 0);
  edges.forEach(([a, b], idx) => {
    const pa = pathTo(a);
    const pb = pathTo(b);
    const ra = pa.at(-1)!;
    const rb = pb.at(-1)!;
    const tones = tonesFor(n, (i) =>
      i === ra || i === rb ? 'active' : pa.includes(i) || pb.includes(i) ? 'window' : undefined,
    );
    if (ra === rb) {
      push(
        `Aresta ${a}-${b}: find(${a}) = find(${b}) = ${ra}. Já estão no mesmo conjunto: essa aresta fecha um ciclo (redundante).`,
        tonesFor(n, (i) =>
          i === a || i === b ? 'bad' : pa.includes(i) || pb.includes(i) ? 'window' : undefined,
        ),
        idx + 1,
      );
    } else {
      push(
        `Aresta ${a}-${b}: find(${a}) = ${ra} e find(${b}) = ${rb}, raízes diferentes.`,
        tones,
        idx,
      );
      const [big, small] = size[ra]! >= size[rb]! ? [ra, rb] : [rb, ra];
      parent[small] = big;
      size[big]! += size[small]!;
      components--;
      push(
        `União por tamanho: a raiz ${small} passa a apontar para ${big}. Componentes: ${components}.`,
        tonesFor(n, (i) => (i === big ? 'found' : i === small ? 'active' : undefined)),
        idx + 1,
      );
    }
    // Compressão de caminho: quem foi visitado aponta direto para a raiz.
    const compressed = [...new Set([...pa, ...pb])].filter((x) => parent[x] !== pathTo(x).at(-1));
    for (const x of compressed) parent[x] = pathTo(x).at(-1)!;
    if (compressed.length)
      push(
        `Compressão de caminho: ${compressed.join(', ')} ${compressed.length === 1 ? 'passa' : 'passam'} a apontar direto para a raiz.`,
        tonesFor(n, (i) => (compressed.includes(i) ? 'found' : undefined)),
        idx + 1,
      );
  });
  push(
    `Fim: ${components} ${components === 1 ? 'componente conectado' : 'componentes conectados'}. Cada operação custa quase O(1).`,
    tonesFor(n, (i) => (parent[i] === i ? 'found' : undefined)),
    edges.length,
  );
  return { cells, steps };
}

/** Topological Sort (Kahn): tira da fila quem não tem mais pré-requisitos. */
export function topoSortSteps(edges: Edge[]): VizResult {
  const n = edges.length ? Math.max(...edges.flat()) + 1 : 0;
  const unique = [...new Map(edges.map((e) => [`${e[0]}-${e[1]}`, e])).values()];
  const out = Array.from({ length: n }, () => [] as number[]);
  const indeg = Array.from({ length: n }, () => 0);
  for (const [a, b] of unique) {
    out[a]!.push(b);
    indeg[b]!++;
  }
  // Camada = maior distância a partir de uma fonte; nós em ciclo vão para a última coluna.
  const layer = Array.from({ length: n }, () => 0);
  const deg = [...indeg];
  const q = deg.flatMap((d, i) => (d === 0 ? [i] : []));
  const seen = new Set(q);
  while (q.length) {
    const u = q.shift()!;
    for (const v of out[u]!) {
      layer[v] = Math.max(layer[v]!, layer[u]! + 1);
      if (--deg[v]! === 0) {
        q.push(v);
        seen.add(v);
      }
    }
  }
  const lastLayer = Math.max(0, ...[...seen].map((i) => layer[i]!)) + 1;
  for (let i = 0; i < n; i++) if (!seen.has(i)) layer[i] = lastLayer;
  const byLayer = new Map<number, number[]>();
  for (let i = 0; i < n; i++) byLayer.set(layer[i]!, [...(byLayer.get(layer[i]!) ?? []), i]);
  const tallest = Math.max(0, ...[...byLayer.values()].map((l) => l.length));
  const nodes = Array.from({ length: n }, (_, i) => {
    const column = byLayer.get(layer[i]!)!;
    return { x: layer[i]!, y: column.indexOf(i) + (tallest - column.length) / 2 };
  });
  // Camadas vazias (só possíveis antes da coluna de ciclo) não deixam buraco.
  const used = [...new Set(nodes.map((p) => p.x))].sort((a, b) => a - b);
  nodes.forEach((p) => (p.x = used.indexOf(p.x)));
  const layout = { type: 'graph' as const, nodes, edges: unique };
  const cells: CellValue[] = Array.from({ length: n }, (_, i) => i);

  const steps: VizStep[] = [];
  const order: number[] = [];
  const queue = indeg.flatMap((d, i) => (d === 0 ? [i] : []));
  const remaining = [...indeg];
  const push = (message: string, active: number | null, bad = false) =>
    steps.push({
      pointers: Object.fromEntries(
        remaining.flatMap((d, i) =>
          order.includes(i) || i === active ? [] : [[i, [`grau ${d}`]]],
        ),
      ),
      tones: tonesFor(n, (i) =>
        i === active
          ? 'active'
          : order.includes(i)
            ? 'found'
            : queue.includes(i)
              ? 'window'
              : bad
                ? 'bad'
                : undefined,
      ),
      message,
      facts: [['ordem', order.join(' → ') || '—']],
      strip: { label: 'Fila (grau de entrada 0)', items: [...queue] },
    });

  if (!n) {
    return {
      cells,
      layout,
      steps: [{ pointers: {}, tones: {}, message: 'Digite arestas como 0-1.', facts: [] }],
    };
  }
  push(
    'Grau de entrada = quantas setas chegam ao nó. Quem tem grau 0 não depende de ninguém e entra na fila.',
    null,
  );
  while (queue.length) {
    const u = queue.shift()!;
    order.push(u);
    const freed: number[] = [];
    for (const v of out[u]!)
      if (--remaining[v]! === 0) {
        queue.push(v);
        freed.push(v);
      }
    push(
      out[u]!.length
        ? `Tira ${u} da fila e remove suas setas.${freed.length ? ` ${freed.join(' e ')} ${freed.length === 1 ? 'ficou' : 'ficaram'} com grau 0 e ${freed.length === 1 ? 'entra' : 'entram'} na fila.` : ' Ninguém novo ficou com grau 0.'}`
        : `Tira ${u} da fila. Não tem setas saindo.`,
      u,
    );
  }
  if (order.length < n)
    push(
      `A fila esvaziou com ${n - order.length} ${n - order.length === 1 ? 'nó' : 'nós'} sobrando: há um ciclo, então não existe ordem topológica.`,
      null,
      true,
    );
  else push(`Ordem topológica: ${order.join(' → ')}. Tempo O(V + E).`, null);
  return { cells, layout, steps };
}
