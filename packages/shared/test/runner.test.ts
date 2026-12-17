import { describe, expect, it } from 'vitest';
import { PROBLEMS_BY_SLUG, RUN_SPECS, judge, starterCode, type RunSpec } from '../src/index.ts';
import { REFERENCE } from './reference/solutions.ts';

describe('problemas executáveis', () => {
  it('nos Two Sum, cada caso tem um único par', () => {
    for (const slug of ['two-sum', 'two-sum-ii-input-array-is-sorted']) {
      for (const { args } of RUN_SPECS[slug]!.cases) {
        const [nums, target] = args as [number[], number];
        let pairs = 0;
        for (let i = 0; i < nums.length; i++)
          for (let j = i + 1; j < nums.length; j++) if (nums[i]! + nums[j]! === target) pairs++;
        expect(pairs, `${slug} ${JSON.stringify(args)}`).toBe(1);
      }
    }
  });

  it('todo problema executável existe no catálogo e tem solução de referência', () => {
    for (const slug of Object.keys(RUN_SPECS)) {
      expect(PROBLEMS_BY_SLUG.has(slug), slug).toBe(true);
      expect(REFERENCE[slug], slug).toBeTypeOf('function');
    }
  });

  it('as respostas esperadas batem com a solução de referência', () => {
    for (const [slug, spec] of Object.entries(RUN_SPECS)) {
      expect(spec.cases.length, slug).toBeGreaterThanOrEqual(4);
      spec.cases.forEach(({ args, expected }, i) => {
        expect(args, `${slug} #${i + 1}`).toHaveLength(spec.params.length);
        const copy = JSON.parse(JSON.stringify(args)) as never[];
        const result = REFERENCE[slug]!(...copy);
        const got = spec.mutates === undefined ? result : copy[spec.mutates];
        expect(judge(spec, args, expected, got), `${slug} #${i + 1}`).toBe(true);
      });
    }
  });
});

const spec = (over: Partial<RunSpec>): RunSpec => ({
  fn: 'f',
  params: [['nums', 'int[]']],
  returns: 'int[]',
  statement: [],
  cases: [],
  ...over,
});

describe('judge', () => {
  it('compara exato, sem ordem, sem ordem profunda e com tolerância', () => {
    expect(judge(spec({}), [], [1, 2], [1, 2])).toBe(true);
    expect(judge(spec({}), [], [1, 2], [2, 1])).toBe(false);
    expect(judge(spec({ compare: 'unordered' }), [], [1, 2], [2, 1])).toBe(true);
    expect(judge(spec({ compare: 'unordered' }), [], [1, 2], [1, 1])).toBe(false);
    expect(judge(spec({ compare: 'unordered-deep' }), [], [[1, 2], [3]], [[3], [2, 1]])).toBe(true);
    expect(judge(spec({ compare: 'float' }), [], 0.1 + 0.2, 0.3)).toBe(true);
    expect(judge(spec({}), [], true, 1)).toBe(false);
  });

  it('aceita qualquer ordem topológica válida', () => {
    const s = spec({ compare: 'topo-order' });
    const args = [
      3,
      [
        [1, 0],
        [2, 0],
      ],
    ];
    expect(judge(s, args, [0, 1, 2], [0, 2, 1])).toBe(true);
    expect(judge(s, args, [0, 1, 2], [1, 0, 2])).toBe(false);
    expect(
      judge(
        s,
        [
          2,
          [
            [0, 1],
            [1, 0],
          ],
        ],
        [],
        [],
      ),
    ).toBe(true);
  });
});

describe('starterCode', () => {
  const twoSum = RUN_SPECS['two-sum']!;
  it('gera a assinatura do LeetCode em cada linguagem', () => {
    expect(starterCode(twoSum, 'python')).toContain(
      'def twoSum(self, nums: List[int], target: int) -> List[int]:',
    );
    expect(starterCode(twoSum, 'typescript')).toContain(
      'function twoSum(nums: number[], target: number): number[] {',
    );
    expect(starterCode(twoSum, 'java')).toContain('public int[] twoSum(int[] nums, int target) {');
  });
});
