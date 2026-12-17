import type { ArgType } from '@algoky/shared';

/**
 * ListNode e TreeNode no formato do LeetCode, e a conversão entre eles e os
 * arrays usados nos casos de teste (árvores por nível, com null nos buracos).
 */
export class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val?: number, next?: ListNode | null) {
    this.val = val ?? 0;
    this.next = next ?? null;
  }
}

export class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val?: number, left?: TreeNode | null, right?: TreeNode | null) {
    this.val = val ?? 0;
    this.left = left ?? null;
    this.right = right ?? null;
  }
}

function toList(values: number[]): ListNode | null {
  const dummy = new ListNode();
  let tail = dummy;
  for (const v of values) tail = tail.next = new ListNode(v);
  return dummy.next;
}

function fromList(head: unknown): number[] {
  const out: number[] = [];
  const seen = new Set<unknown>();
  for (let node = head as ListNode | null; node; node = node.next) {
    if (seen.has(node)) throw new Error('A lista devolvida tem um ciclo.');
    seen.add(node);
    out.push(node.val);
  }
  return out;
}

function toTree(values: Array<number | null>): TreeNode | null {
  if (!values.length || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    for (const side of ['left', 'right'] as const) {
      const v = values[i++];
      if (v !== null && v !== undefined) queue.push((node[side] = new TreeNode(v)));
    }
  }
  return root;
}

function fromTree(root: unknown): Array<number | null> {
  const out: Array<number | null> = [];
  const queue: Array<TreeNode | null> = [root as TreeNode | null];
  while (queue.length) {
    const node = queue.shift()!;
    out.push(node ? node.val : null);
    if (node) queue.push(node.left, node.right);
  }
  while (out.length && out.at(-1) === null) out.pop();
  return out;
}

export function toInput(value: unknown, type: ArgType): unknown {
  if (type === 'ListNode') return toList(value as number[]);
  if (type === 'TreeNode') return toTree(value as Array<number | null>);
  return value;
}

export function toOutput(value: unknown, type: ArgType): unknown {
  if (type === 'ListNode') return fromList(value);
  if (type === 'TreeNode') return fromTree(value);
  return value;
}
