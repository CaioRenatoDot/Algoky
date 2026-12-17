/**
 * Soluções de referência (força bruta ou clássicas), usadas só para conferir
 * as respostas esperadas dos problemas executáveis.
 */
import { MORE_REFERENCE } from './more.ts';

type Fn = (...args: never[]) => unknown;

const sortNum = (a: number[]) => [...a].sort((x, y) => x - y);

export const REFERENCE: Record<string, Fn> = {
  'two-sum': (nums: number[], target: number) => {
    for (let i = 0; i < nums.length; i++)
      for (let j = i + 1; j < nums.length; j++) if (nums[i]! + nums[j]! === target) return [i, j];
    return [];
  },
  'contains-duplicate': (nums: number[]) => new Set(nums).size !== nums.length,
  'valid-anagram': (s: string, t: string) => [...s].sort().join('') === [...t].sort().join(''),
  'group-anagrams': (strs: string[]) => {
    const groups = new Map<string, string[]>();
    for (const s of strs) {
      const k = [...s].sort().join('');
      groups.set(k, [...(groups.get(k) ?? []), s]);
    }
    return [...groups.values()];
  },
  'top-k-frequent-elements': (nums: number[], k: number) => {
    const count = new Map<number, number>();
    for (const x of nums) count.set(x, (count.get(x) ?? 0) + 1);
    return [...count]
      .sort((a, b) => b[1] - a[1])
      .slice(0, k)
      .map(([v]) => v);
  },
  'product-of-array-except-self': (nums: number[]) =>
    nums.map((_, i) => nums.reduce((p, x, j) => (j === i ? p : p * x), 1) + 0),
  'longest-consecutive-sequence': (nums: number[]) => {
    const set = new Set(nums);
    let best = 0;
    for (const x of set) {
      let len = 0;
      while (set.has(x + len)) len++;
      best = Math.max(best, len);
    }
    return best;
  },
  'valid-palindrome': (s: string) => {
    const t = s.toLowerCase().replace(/[^a-z0-9]/g, '');
    return t === [...t].reverse().join('');
  },
  'two-sum-ii-input-array-is-sorted': (numbers: number[], target: number) => {
    for (let i = 0; i < numbers.length; i++)
      for (let j = i + 1; j < numbers.length; j++)
        if (numbers[i]! + numbers[j]! === target) return [i + 1, j + 1];
    return [];
  },
  '3sum': (nums: number[]) => {
    const seen = new Map<string, number[]>();
    for (let i = 0; i < nums.length; i++)
      for (let j = i + 1; j < nums.length; j++)
        for (let k = j + 1; k < nums.length; k++)
          if (nums[i]! + nums[j]! + nums[k]! === 0) {
            const t = sortNum([nums[i]!, nums[j]!, nums[k]!]);
            seen.set(t.join(), t);
          }
    return [...seen.values()];
  },
  'container-with-most-water': (h: number[]) => {
    let best = 0;
    for (let i = 0; i < h.length; i++)
      for (let j = i + 1; j < h.length; j++)
        best = Math.max(best, (j - i) * Math.min(h[i]!, h[j]!));
    return best;
  },
  'trapping-rain-water': (h: number[]) =>
    h.reduce(
      (sum, x, i) =>
        sum + Math.max(0, Math.min(Math.max(...h.slice(0, i + 1)), Math.max(...h.slice(i))) - x),
      0,
    ),
  'best-time-to-buy-and-sell-stock': (p: number[]) => {
    let best = 0;
    for (let i = 0; i < p.length; i++)
      for (let j = i + 1; j < p.length; j++) best = Math.max(best, p[j]! - p[i]!);
    return best;
  },
  'longest-substring-without-repeating-characters': (s: string) => {
    let best = 0;
    for (let i = 0; i < s.length; i++)
      for (let j = i; j <= s.length; j++)
        if (new Set(s.slice(i, j)).size === j - i) best = Math.max(best, j - i);
    return best;
  },
  'valid-parentheses': (s: string) => {
    let t = s;
    for (let prev = ''; prev !== t;) {
      prev = t;
      t = t.replace(/\(\)|\[\]|\{\}/g, '');
    }
    return t === '';
  },
  'daily-temperatures': (t: number[]) =>
    t.map((x, i) => {
      const j = t.findIndex((y, k) => k > i && y > x);
      return j === -1 ? 0 : j - i;
    }),
  'binary-search': (nums: number[], target: number) => nums.indexOf(target),
  'search-in-rotated-sorted-array': (nums: number[], target: number) => nums.indexOf(target),
  'merge-intervals': (intervals: number[][]) => {
    const out: number[][] = [];
    for (const [s, e] of [...intervals].sort((a, b) => a[0]! - b[0]!)) {
      const top = out.at(-1);
      if (top && s! <= top[1]!) top[1] = Math.max(top[1]!, e!);
      else out.push([s!, e!]);
    }
    return out;
  },
  'climbing-stairs': (n: number) => {
    let [a, b] = [1, 1];
    for (let i = 0; i < n; i++) [a, b] = [b, a + b];
    return a;
  },
  ...MORE_REFERENCE,
};
