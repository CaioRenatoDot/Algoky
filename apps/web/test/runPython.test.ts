// @vitest-environment node
import { RUN_SPECS, judge } from '@algoky/shared';
import { loadPyodide, type PyodideInterface } from 'pyodide';
import { beforeAll, describe, expect, it } from 'vitest';
import { installHarness, runPython } from '../src/lib/runner/runPython.ts';

let py: PyodideInterface;
beforeAll(async () => {
  py = await loadPyodide();
  installHarness(py);
}, 60_000);

const spec = RUN_SPECS['two-sum']!;
const req = (code: string, over = {}) => ({
  code,
  fn: spec.fn,
  params: spec.params.map(([, t]) => t),
  returns: spec.returns,
  cases: spec.cases.map((c) => c.args),
  ...over,
});

describe('runPython', () => {
  it('roda a classe Solution no formato do LeetCode, com typing e print', () => {
    const code = `
class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        seen = {}
        for i, x in enumerate(nums):
            if target - x in seen:
                print("achei", i)
                return [seen[target - x], i]
            seen[x] = i
`;
    const results = runPython(py, req(code));
    results.forEach((r, i) =>
      expect(judge(spec, spec.cases[i]!.args, spec.cases[i]!.expected, r.output)).toBe(true),
    );
    expect(results[0]!.logs).toBe('achei 2');
  });

  it('isola erros por caso com a linha do código e acusa return ausente', () => {
    const code = `class Solution:
    def twoSum(self, nums, target):
        if len(nums) == 2:
            return None
        return [0, nums[10]]
`;
    const results = runPython(py, req(code));
    expect(results[1]!.output).toBeUndefined();
    expect(results[0]!.error).toBe('IndexError: list index out of range (linha 5)');
  });

  it('explica erro de sintaxe e método ausente', () => {
    expect(() =>
      runPython(py, req('class Solution:\n    def twoSum(self, nums, target)\n')),
    ).toThrow(/Erro de sintaxe na linha 2/);
    expect(() => runPython(py, req('class Solution:\n    pass\n'))).toThrow(/twoSum/);
  });

  it('converte listas e árvores, e confere entradas alteradas', () => {
    const list = runPython(
      py,
      req(
        `class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        prev = None
        while head:
            head.next, prev, head = prev, head, head.next
        return prev
`,
        {
          fn: 'reverseList',
          params: ['ListNode'],
          returns: 'ListNode',
          cases: [[[1, 2, 3]], [[]]],
        },
      ),
    );
    expect(list.map((r) => r.output)).toEqual([[3, 2, 1], []]);
    const tree = runPython(
      py,
      req(
        `class Solution:
    def invertTree(self, root):
        if root:
            root.left, root.right = self.invertTree(root.right), self.invertTree(root.left)
        return root
`,
        {
          fn: 'invertTree',
          params: ['TreeNode'],
          returns: 'TreeNode',
          cases: [[[1, 2, 3, null, 4]]],
        },
      ),
    );
    expect(tree[0]!.output).toEqual([1, 3, 2, null, null, 4]);
    const mutated = runPython(
      py,
      req(`class Solution:\n    def sortIt(self, nums):\n        nums.sort()\n`, {
        fn: 'sortIt',
        params: ['int[]'],
        returns: 'void',
        mutates: 0,
        cases: [[[3, 1, 2]]],
      }),
    );
    expect(mutated[0]!.output).toEqual([1, 2, 3]);
  });

  it('não deixa estado de uma execução vazar para a próxima', () => {
    runPython(
      py,
      req('X = 1\nclass Solution:\n    def twoSum(self, nums, target):\n        return [0, 1]\n'),
    );
    const second = runPython(
      py,
      req('class Solution:\n    def twoSum(self, nums, target):\n        return [X]\n'),
    );
    expect(second[0]!.error).toMatch(/NameError/);
  });
});
