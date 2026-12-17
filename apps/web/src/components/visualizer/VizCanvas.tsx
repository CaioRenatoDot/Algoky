import { clsx } from 'clsx';
import type { CellTone, CellValue, VizLayout, VizResult, VizStep } from './steps.ts';
import { TONE_CLASS } from './tones.ts';

function Pointers({ labels }: { labels: string[] | undefined }) {
  return labels?.map((p) => (
    <span
      key={p}
      className="rounded bg-text px-1 font-mono text-[10px] font-semibold whitespace-nowrap text-bg"
    >
      {p}
    </span>
  ));
}

const cellClass = (tone: CellTone | undefined, extra?: string, compact = false) =>
  clsx(
    'grid place-items-center border font-mono transition-all duration-300',
    compact ? 'h-7 w-7 text-xs' : 'h-11 w-11 text-sm',
    TONE_CLASS[tone ?? 'default'],
    extra,
  );

function RowLayout({ values, step }: { values: CellValue[]; step: VizStep }) {
  return (
    <div className="mx-auto w-max px-1">
      <div className="flex gap-1.5 pt-7">
        {values.map((c, i) => (
          <div key={i} className="relative flex flex-col items-center">
            <div className="absolute -top-6 flex gap-0.5">
              <Pointers labels={step.pointers[i]} />
            </div>
            <div className={cellClass(step.tones[i], 'rounded-lg')}>{c}</div>
            <span className="mt-1 font-mono text-[10px] text-subtle">{i}</span>
          </div>
        ))}
      </div>
      {step.row && (
        <div className="mt-3">
          <p className="mb-1 text-xs text-muted">{step.row.label}</p>
          <div className="flex gap-1.5">
            {step.row.values.map((v, i) => (
              <div
                key={i}
                className="grid h-8 w-11 place-items-center rounded-md bg-surface-2 font-mono text-xs"
              >
                {v}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function GridLayout({
  values,
  step,
  layout,
}: {
  values: CellValue[];
  step: VizStep;
  layout: Extract<VizLayout, { type: 'grid' }>;
}) {
  const { cols, rowLabels, colLabels, compact } = layout;
  const labelClass = 'grid place-items-center px-1 font-mono text-xs text-muted';
  return (
    <div
      className={clsx('mx-auto grid w-max px-1', compact ? 'gap-0.5' : 'gap-1')}
      style={{
        gridTemplateColumns: `${rowLabels ? 'minmax(1.25rem, auto) ' : ''}repeat(${cols}, ${compact ? '1.75rem' : '2.75rem'})`,
      }}
    >
      {colLabels && (
        <>
          {rowLabels && <span />}
          {colLabels.map((l, i) => (
            <span key={i} className={clsx(labelClass, 'h-5')}>
              {l}
            </span>
          ))}
        </>
      )}
      {values.map((v, i) => (
        <div key={i} className="contents">
          {rowLabels && i % cols === 0 && <span className={labelClass}>{rowLabels[i / cols]}</span>}
          <div
            className={cellClass(
              step.tones[i],
              compact ? 'relative rounded' : 'relative rounded-md',
              compact,
            )}
          >
            {v}
            <div className="absolute -top-1 -left-1 flex">
              <Pointers labels={step.pointers[i]} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Lista ligada: setas entre vizinhos mostram para onde cada nó aponta. */
function ListLayout({ values, step }: { values: CellValue[]; step: VizStep }) {
  const links = step.links ?? values.map((_, i) => (i + 1 < values.length ? i + 1 : null));
  const nullTag = <span className="font-mono text-xs text-subtle">null</span>;
  return (
    <div className="mx-auto flex w-max items-center px-1 pt-7">
      {links[0] === null && values.length > 1 && (
        <span className="mb-4 flex items-center gap-1 pr-1">
          {nullTag}
          <Arrow dir="left" />
        </span>
      )}
      {values.map((v, i) => (
        <div key={i} className="flex items-center">
          <div className="relative flex flex-col items-center">
            <div className="absolute -top-6 flex gap-0.5">
              <Pointers labels={step.pointers[i]} />
            </div>
            <div className={cellClass(step.tones[i], 'rounded-lg')}>{v}</div>
            <span className="mt-1 font-mono text-[10px] text-subtle">{i}</span>
          </div>
          {i + 1 < values.length && (
            <span className="mb-4 grid w-9 place-items-center">
              {links[i] === i + 1 ? (
                <Arrow dir="right" />
              ) : links[i + 1] === i ? (
                <Arrow dir="left" />
              ) : null}
            </span>
          )}
        </div>
      ))}
      {links[values.length - 1] === null && (
        <span className="mb-4 flex items-center gap-1 pl-1">
          <Arrow dir="right" />
          {nullTag}
        </span>
      )}
    </div>
  );
}

function Arrow({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg width="28" height="12" viewBox="0 0 28 12" className="text-muted" aria-hidden>
      <g transform={dir === 'left' ? 'rotate(180 14 6)' : undefined}>
        <line x1="2" y1="6" x2="24" y2="6" stroke="currentColor" strokeWidth="1.5" />
        <path d="M19 2 L25 6 L19 10" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

const COL = 48;
const LEVEL = 72;
const NODE = 44;
const TOP = 20;

function TreeLayout({
  values,
  step,
  nodes,
}: {
  values: CellValue[];
  step: VizStep;
  nodes: Extract<VizLayout, { type: 'tree' }>['nodes'];
}) {
  if (!nodes.length) return null;
  const width = (Math.max(...nodes.map((n) => n.x)) + 1) * COL;
  const height = TOP + Math.max(...nodes.map((n) => n.depth)) * LEVEL + NODE + 2;
  const cx = (n: { x: number }) => n.x * COL + COL / 2;
  const cy = (n: { depth: number }) => TOP + n.depth * LEVEL + NODE / 2;
  return (
    <div className="relative mx-auto" style={{ width, height }}>
      <svg
        className="absolute inset-0 text-border-strong"
        width={width}
        height={height}
        aria-hidden
      >
        {nodes.map((n, i) => {
          if (n.parent === null || step.tones[i] === 'hidden') return null;
          const p = nodes[n.parent]!;
          return <line key={i} x1={cx(p)} y1={cy(p)} x2={cx(n)} y2={cy(n)} stroke="currentColor" />;
        })}
      </svg>
      {nodes.map((n, i) => (
        <div key={i} className="absolute" style={{ left: cx(n) - NODE / 2, top: cy(n) - NODE / 2 }}>
          {/* Fundo opaco para a aresta não aparecer através de tons translúcidos. */}
          <div className="rounded-full bg-surface">
            <div className={cellClass(step.tones[i], 'rounded-full')}>{values[i]}</div>
          </div>
          <div className="absolute -top-4 left-1/2 flex -translate-x-1/2">
            <Pointers labels={step.pointers[i]} />
          </div>
        </div>
      ))}
    </div>
  );
}

const GX = 104;
const GY = 64;

/** Grafo dirigido em camadas; arestas saindo do nó ativo se destacam e as já usadas esmaecem. */
function GraphLayout({
  values,
  step,
  layout,
}: {
  values: CellValue[];
  step: VizStep;
  layout: Extract<VizLayout, { type: 'graph' }>;
}) {
  const { nodes, edges } = layout;
  if (!nodes.length) return null;
  const width = Math.max(...nodes.map((n) => n.x)) * GX + NODE + 8;
  const height = Math.max(...nodes.map((n) => n.y)) * GY + NODE + TOP + 4;
  const cx = (i: number) => nodes[i]!.x * GX + NODE / 2 + 4;
  const cy = (i: number) => nodes[i]!.y * GY + NODE / 2 + TOP;
  const r = NODE / 2 + 3;
  return (
    <div className="relative mx-auto" style={{ width, height }}>
      <svg className="absolute inset-0" width={width} height={height} aria-hidden>
        <defs>
          {(['muted', 'accent'] as const).map((k) => (
            <marker
              key={k}
              id={`arrow-${k}`}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path
                d="M0 0 L10 5 L0 10 z"
                className={k === 'accent' ? 'fill-accent' : 'fill-border-strong'}
              />
            </marker>
          ))}
        </defs>
        {edges.map(([a, b], i) => {
          const dx = cx(b) - cx(a);
          const dy = cy(b) - cy(a);
          const len = Math.hypot(dx, dy) || 1;
          const active = step.tones[a] === 'active';
          const used = step.tones[a] === 'found';
          return (
            <line
              key={i}
              x1={cx(a) + (dx / len) * r}
              y1={cy(a) + (dy / len) * r}
              x2={cx(b) - (dx / len) * r}
              y2={cy(b) - (dy / len) * r}
              className={active ? 'stroke-accent' : 'stroke-border-strong'}
              strokeWidth={active ? 2 : 1.5}
              opacity={used ? 0.3 : 1}
              markerEnd={`url(#arrow-${active ? 'accent' : 'muted'})`}
            />
          );
        })}
      </svg>
      {nodes.map((_, i) => (
        <div key={i} className="absolute" style={{ left: cx(i) - NODE / 2, top: cy(i) - NODE / 2 }}>
          <div className="rounded-full bg-surface">
            <div className={cellClass(step.tones[i], 'rounded-full')}>{values[i]}</div>
          </div>
          <div className="absolute -top-4 left-1/2 flex -translate-x-1/2">
            <Pointers labels={step.pointers[i]} />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Desenha um passo do algoritmo na disposição pedida pelo gerador. */
export function VizCanvas({ result, step }: { result: VizResult; step: VizStep }) {
  const layout = result.layout ?? { type: 'row' };
  const values = step.values ?? result.cells;
  return (
    <>
      <div className="overflow-x-auto py-2">
        {layout.type === 'row' && <RowLayout values={values} step={step} />}
        {layout.type === 'list' && <ListLayout values={values} step={step} />}
        {layout.type === 'grid' && <GridLayout values={values} step={step} layout={layout} />}
        {layout.type === 'tree' && <TreeLayout values={values} step={step} nodes={layout.nodes} />}
        {layout.type === 'graph' && <GraphLayout values={values} step={step} layout={layout} />}
      </div>
      {step.strip && (
        <div className="mt-3">
          <p className="mb-1.5 text-xs text-muted">{step.strip.label}</p>
          <div className="flex min-h-8 flex-wrap items-center gap-1.5">
            {step.strip.items.length === 0 && <span className="text-xs text-subtle">vazia</span>}
            {step.strip.items.map((item, i) => (
              <span
                key={i}
                className="rounded-md border border-border bg-surface-2 px-2 py-1 font-mono text-xs"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
