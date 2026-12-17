import { RUN_SPECS } from '@algoky/shared';
import { transform } from 'sucrase';
import { describe, expect, it } from 'vitest';
import { runJs } from '../src/lib/runner/runJs.ts';

const ts = (code: string) => transform(code, { transforms: ['typescript'] }).code;
const spec = RUN_SPECS['two-sum']!;
const req = (over = {}) => ({
  fn: spec.fn,
  params: spec.params.map(([, t]) => t),
  returns: spec.returns,
  cases: spec.cases.map((c) => c.args),
  ...over,
});

describe('runJs', () => {
  it('roda uma função solta em TypeScript e captura o console', () => {
    const code = `
      function twoSum(nums: number[], target: number): number[] {
        const seen = new Map<number, number>();
        for (let i = 0; i < nums.length; i++) {
          const j = seen.get(target - nums[i]);
          if (j !== undefined) { console.log('achei', [j, i]); return [j, i]; }
          seen.set(nums[i], i);
        }
        return [];
      }`;
    const results = runJs(ts(code), req());
    expect(results).toHaveLength(spec.cases.length);
    expect(results[0]!.output).toEqual([1, 2]);
    expect(results[0]!.logs).toBe('achei [1,2]');
  });

  it('aceita a classe Solution e isola erros por caso', () => {
    const code = `class Solution { twoSum(nums: number[]) { if (nums.length > 4) throw new RangeError('grande'); return [0, 1]; } }`;
    const results = runJs(ts(code), req());
    expect(results[1]!.output).toEqual([0, 1]);
    expect(results[0]!.error).toBeUndefined();
    expect(results.find((r) => r.error)!.error).toBe('RangeError: grande');
  });

  it('explica quando a função não existe', () => {
    expect(() => runJs(ts('function outra() {}'), req())).toThrow(/twoSum/);
  });

  it('converte listas e árvores e confere entradas alteradas', () => {
    const list = runJs(
      ts(
        `function reverseList(head: ListNode | null) { let prev = null; while (head) { const n = head.next; head.next = prev; prev = head; head = n; } return prev; }`,
      ),
      { fn: 'reverseList', params: ['ListNode'], returns: 'ListNode', cases: [[[1, 2, 3]], [[]]] },
    );
    expect(list.map((r) => r.output)).toEqual([[3, 2, 1], []]);
    const tree = runJs(
      ts(
        `function invertTree(root: TreeNode | null): TreeNode | null { if (!root) return null; [root.left, root.right] = [invertTree(root.right), invertTree(root.left)]; return root; }`,
      ),
      {
        fn: 'invertTree',
        params: ['TreeNode'],
        returns: 'TreeNode',
        cases: [[[1, 2, 3, null, 4]]],
      },
    );
    expect(tree[0]!.output).toEqual([1, 3, 2, null, null, 4]);
    const mutated = runJs(
      ts(`function sortIt(nums: number[]): void { nums.sort((a, b) => a - b); }`),
      {
        fn: 'sortIt',
        params: ['int[]'],
        returns: 'void',
        mutates: 0,
        cases: [[[3, 1, 2]]],
      },
    );
    expect(mutated[0]!.output).toEqual([1, 2, 3]);
  });
});
