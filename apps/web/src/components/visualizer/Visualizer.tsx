import type { VisualizerKind } from '@algoky/shared';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '../ui/Button.tsx';
import { Input } from '../ui/Field.tsx';
import { parseEdges, parseWords, topoSortSteps, trieSteps, unionFindSteps } from './graphSteps.ts';
import { gridBfsSteps, lcsSteps, parseGrid } from './gridSteps.ts';
import {
  binarySearchSteps,
  coinChangeSteps,
  nextGreaterSteps,
  parseNumbers,
  prefixSumSteps,
  slidingWindowSteps,
  twoPointerSteps,
  type VizResult,
} from './steps.ts';
import {
  jumpGameSteps,
  mergeIntervalsSteps,
  parseIntervals,
  singleNumberSteps,
  spiralSteps,
  twoSumHashSteps,
} from './classicSteps.ts';
import { kthLargestSteps, nQueensSteps, reverseListSteps } from './structSteps.ts';
import { parseTree, treeBfsSteps, treeDfsSteps } from './treeSteps.ts';
import { VizCanvas } from './VizCanvas.tsx';

interface InputConfig {
  label: string;
  initial: string;
  hint?: string;
}

interface VizConfig {
  title: string;
  main: InputConfig;
  /** Segunda entrada, quando o algoritmo precisa de uma. */
  extra?: InputConfig & { numeric?: boolean };
  compute: (main: string, extra: string) => VizResult;
}

const TREE_INPUT: InputConfig = {
  label: 'Árvore (por nível)',
  initial: '1, 2, 3, 4, 5, null, 6, null, null, 7',
  hint: 'Mesmo formato do LeetCode: use null para um filho ausente. Até 15 nós e 5 níveis.',
};
const toNumber = (text: string) => Number(text) || 0;

const CONFIG: Record<VisualizerKind, VizConfig> = {
  'two-pointers': {
    title: 'Par com soma alvo',
    main: { label: 'Array', initial: '1, 3, 4, 6, 8, 11, 15' },
    extra: { label: 'Alvo', initial: '14', numeric: true },
    compute: (a, b) => twoPointerSteps(parseNumbers(a), toNumber(b)),
  },
  'sliding-window': {
    title: 'Maior substring sem repetição',
    main: { label: 'String', initial: 'abcabcbb' },
    compute: (a) => slidingWindowSteps(a.slice(0, 16)),
  },
  'binary-search': {
    title: 'Buscar um valor',
    main: { label: 'Array', initial: '2, 5, 8, 12, 16, 23, 38, 56, 72, 91' },
    extra: { label: 'Alvo', initial: '23', numeric: true },
    compute: (a, b) => binarySearchSteps(parseNumbers(a), toNumber(b)),
  },
  stack: {
    title: 'Próximo elemento maior',
    main: { label: 'Array', initial: '5, 3, 1, 4, 2, 6, 3' },
    compute: (a) => nextGreaterSteps(parseNumbers(a, 12)),
  },
  'prefix-sum': {
    title: 'Subarrays com soma K',
    main: { label: 'Array', initial: '1, 2, 3, -2, 2, 1' },
    extra: { label: 'K', initial: '3', numeric: true },
    compute: (a, b) => prefixSumSteps(parseNumbers(a, 12), toNumber(b)),
  },
  'trees-dfs': {
    title: 'Altura e diâmetro',
    main: TREE_INPUT,
    compute: (a) => treeDfsSteps(parseTree(a)),
  },
  'trees-bfs': {
    title: 'Percurso por níveis',
    main: TREE_INPUT,
    compute: (a) => treeBfsSteps(parseTree(a)),
  },
  graphs: {
    title: 'Menor caminho na grade',
    main: {
      label: 'Grade',
      initial: '00010 11010 00000 01110 00000',
      hint: 'Uma linha por grupo: 0 é livre, 1 é parede. Até 6 linhas e 8 colunas.',
    },
    compute: (a) => gridBfsSteps(parseGrid(a)),
  },
  'dp-1d': {
    title: 'Troco com menos moedas',
    main: { label: 'Moedas', initial: '1, 3, 4' },
    extra: { label: 'Valor (até 15)', initial: '6', numeric: true },
    compute: (a, b) => coinChangeSteps(parseNumbers(a, 6), toNumber(b)),
  },
  'dp-2d': {
    title: 'Maior subsequência comum',
    main: { label: 'Primeira string', initial: 'abcde', hint: 'Até 7 caracteres em cada string.' },
    extra: { label: 'Segunda string', initial: 'ace' },
    compute: (a, b) => lcsSteps(a, b),
  },
  'linked-list': {
    title: 'Inverter a lista',
    main: { label: 'Lista', initial: '1, 2, 3, 4, 5', hint: 'Até 8 nós.' },
    compute: (a) => reverseListSteps(parseNumbers(a, 8)),
  },
  heap: {
    title: 'K-ésimo maior com min-heap',
    main: { label: 'Números', initial: '3, 2, 1, 5, 6, 4, 8, 7' },
    extra: { label: 'K (1 a 7)', initial: '3', numeric: true },
    compute: (a, b) => kthLargestSteps(parseNumbers(a, 12), toNumber(b)),
  },
  backtracking: {
    title: 'N rainhas',
    main: { label: 'Tamanho do tabuleiro (4 a 6)', initial: '4' },
    compute: (a) => nQueensSteps(toNumber(a)),
  },
  'arrays-hashing': {
    title: 'Par com soma alvo via hash map',
    main: { label: 'Array', initial: '3, 8, 11, 2, 7, 15' },
    extra: { label: 'Alvo', initial: '9', numeric: true },
    compute: (a, b) => twoSumHashSteps(parseNumbers(a, 12), toNumber(b)),
  },
  greedy: {
    title: 'Alcance máximo (Jump Game)',
    main: {
      label: 'Saltos máximos',
      initial: '1, 2, 0, 1, 3, 0, 1',
      hint: 'Teste 3, 2, 1, 0, 4 para ver o alcance travar.',
    },
    compute: (a) => jumpGameSteps(parseNumbers(a, 12).map((x) => Math.max(0, Math.trunc(x)))),
  },
  intervals: {
    title: 'Mesclar intervalos',
    main: {
      label: 'Intervalos',
      initial: '1-3, 8-10, 2-6, 12-14, 9-11',
      hint: 'Pares início-fim com valores de 0 a 15. Até 6 intervalos.',
    },
    compute: (a) => mergeIntervalsSteps(parseIntervals(a)),
  },
  'matrix-math': {
    title: 'Percurso em espiral',
    main: { label: 'Linhas × colunas (até 6 × 6)', initial: '4 x 5' },
    compute: (a) => {
      const [rows = 1, cols = 1] = (a.match(/\d+/g) ?? []).map(Number);
      return spiralSteps(rows, cols);
    },
  },
  'bit-manipulation': {
    title: 'Número sem par com XOR',
    main: { label: 'Números', initial: '4, 1, 2, 1, 2', hint: 'Até 7 números de 0 a 127.' },
    compute: (a) => singleNumberSteps(parseNumbers(a, 7)),
  },
  trie: {
    title: 'Inserir e buscar na trie',
    main: {
      label: 'Palavras',
      initial: 'cat, car, cart, dog, do',
      hint: 'Até 5 palavras com até 5 letras (a–z).',
    },
    extra: { label: 'Buscar', initial: 'ca' },
    compute: (a, b) => trieSteps(parseWords(a), b),
  },
  'union-find': {
    title: 'Unir conjuntos e achar ciclos',
    main: {
      label: 'Arestas',
      initial: '0-1, 1-2, 3-4, 2-0, 4-5, 1-4',
      hint: 'Pares de nós de 0 a 9. Até 10 arestas.',
    },
    compute: (a) => unionFindSteps(parseEdges(a, 10)),
  },
  'topological-sort': {
    title: 'Ordem topológica (Kahn)',
    main: {
      label: 'Dependências',
      initial: '0-1, 0-2, 1-3, 2-3, 3-4, 5-2',
      hint: '0-1 quer dizer que 0 vem antes de 1. Nós de 0 a 7, até 10 arestas.',
    },
    compute: (a) => topoSortSteps(parseEdges(a, 8)),
  },
};

export function Visualizer({ kind }: { kind: VisualizerKind }) {
  const { main, extra, compute } = CONFIG[kind];
  const [mainText, setMainText] = useState(main.initial);
  const [extraText, setExtraText] = useState(extra?.initial ?? '');
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const result = useMemo(() => compute(mainText, extraText), [compute, mainText, extraText]);
  const last = result.steps.length - 1;
  const current = result.steps[Math.min(step, last)]!;

  // "Tocando" é derivado: a animação para sozinha ao chegar no último passo.
  const isPlaying = playing && step < last;
  useEffect(() => {
    if (!isPlaying) return;
    const id = setTimeout(() => setStep((s) => s + 1), 1100);
    return () => clearTimeout(id);
  }, [isPlaying, step]);

  const restartWith = (update: () => void) => {
    update();
    setStep(0);
    setPlaying(false);
  };

  const onKey = (e: React.KeyboardEvent) => {
    // Nos campos de texto, as setas movem o cursor.
    if (e.target instanceof HTMLInputElement) return;
    if (e.key === 'ArrowRight') setStep((s) => Math.min(last, s + 1));
    if (e.key === 'ArrowLeft') setStep((s) => Math.max(0, s - 1));
  };

  return (
    <div className="rounded-2xl border border-border bg-surface p-5" onKeyDown={onKey}>
      <div className="flex flex-wrap items-end gap-3">
        <label className="min-w-0 flex-1 text-sm">
          <span className="mb-1.5 block font-medium">{main.label}</span>
          <Input
            value={mainText}
            onChange={(e) => restartWith(() => setMainText(e.target.value))}
            className="font-mono"
          />
        </label>
        {extra && (
          <label className={extra.numeric ? 'w-28 text-sm' : 'min-w-0 flex-1 text-sm'}>
            <span className="mb-1.5 block font-medium">{extra.label}</span>
            <Input
              value={extraText}
              onChange={(e) => restartWith(() => setExtraText(e.target.value))}
              inputMode={extra.numeric ? 'numeric' : undefined}
              className="font-mono"
            />
          </label>
        )}
      </div>
      {main.hint && <p className="mt-2 text-xs text-muted">{main.hint}</p>}

      <div className="mt-5">
        <VizCanvas result={result} step={current} />
      </div>

      <div className="mt-4 min-h-[4.5rem] rounded-xl bg-surface-2 px-4 py-3" aria-live="polite">
        <p className="text-sm">{current.message}</p>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-muted">
          {current.facts.map(([k, v]) => (
            <span key={k}>
              {k}: <span className="text-text">{v}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setPlaying(false);
              setStep(0);
            }}
            aria-label="Reiniciar"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            aria-label="Passo anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            onClick={() => {
              if (step >= last) setStep(0);
              setPlaying(step >= last ? true : !isPlaying);
            }}
            className="w-24"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {isPlaying ? 'Pausar' : step >= last ? 'De novo' : 'Animar'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setStep((s) => Math.min(last, s + 1))}
            disabled={step >= last}
            aria-label="Próximo passo"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <span className="text-xs text-muted tabular-nums">
          Passo {Math.min(step, last) + 1} de {last + 1} · use ← →
        </span>
      </div>
    </div>
  );
}

export const VISUALIZER_TITLE = Object.fromEntries(
  Object.entries(CONFIG).map(([k, v]) => [k, v.title]),
) as Record<VisualizerKind, string>;
