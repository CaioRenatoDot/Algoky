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

const cellClass = (tone: CellTone | undefined, extra?: string) =>
  clsx(
    'grid h-11 w-11 place-items-center border font-mono text-sm transition-all duration-300',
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
  const { cols, rowLabels, colLabels } = layout;
  const labelClass = 'grid place-items-center font-mono text-xs text-muted';
  return (
    <div
      className="mx-auto grid w-max gap-1 px-1"
      style={{ gridTemplateColumns: `${rowLabels ? '1.25rem ' : ''}repeat(${cols}, 2.75rem)` }}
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
          <div className={cellClass(step.tones[i], 'relative rounded-md')}>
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
  const width = nodes.length * COL;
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
          if (n.parent === null) return null;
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

/** Desenha um passo do algoritmo na disposição pedida pelo gerador. */
export function VizCanvas({ result, step }: { result: VizResult; step: VizStep }) {
  const layout = result.layout ?? { type: 'row' };
  const values = step.values ?? result.cells;
  return (
    <>
      <div className="overflow-x-auto py-2">
        {layout.type === 'row' && <RowLayout values={values} step={step} />}
        {layout.type === 'grid' && <GridLayout values={values} step={step} layout={layout} />}
        {layout.type === 'tree' && <TreeLayout values={values} step={step} nodes={layout.nodes} />}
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
