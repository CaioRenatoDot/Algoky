# Executor de Python do Algoky (roda no Pyodide, dentro do worker).
# Recebe o código do usuário e os casos em JSON e devolve os resultados em JSON.
import copy
import io
import json
import sys
import time
import traceback

# O que o LeetCode já deixa importado no Python 3.
PRELUDE = """
from typing import *
import collections, heapq, math, bisect, itertools, functools, string, re, random, operator
from collections import *
from heapq import *
from bisect import *
from itertools import *
from functools import lru_cache, cache, reduce, cmp_to_key
from math import inf, gcd, sqrt, ceil, floor, log2

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
"""

FILENAME = "solucao.py"
MAX_LOG = 4000


def _to_list(ns, values):
    dummy = ns["ListNode"]()
    tail = dummy
    for v in values:
        tail.next = ns["ListNode"](v)
        tail = tail.next
    return dummy.next


def _from_list(head):
    out, seen = [], set()
    while head is not None:
        if id(head) in seen:
            raise ValueError("A lista devolvida tem um ciclo.")
        seen.add(id(head))
        out.append(head.val)
        head = head.next
    return out


def _to_tree(ns, values):
    if not values or values[0] is None:
        return None
    root = ns["TreeNode"](values[0])
    queue, i = [root], 1
    while queue and i < len(values):
        node = queue.pop(0)
        for side in ("left", "right"):
            if i < len(values) and values[i] is not None:
                child = ns["TreeNode"](values[i])
                setattr(node, side, child)
                queue.append(child)
            i += 1
    return root


def _from_tree(root):
    out, queue = [], [root]
    while queue:
        node = queue.pop(0)
        out.append(None if node is None else node.val)
        if node is not None:
            queue.extend([node.left, node.right])
    while out and out[-1] is None:
        out.pop()
    return out


def _to_input(ns, value, kind):
    if kind == "ListNode":
        return _to_list(ns, value)
    if kind == "TreeNode":
        return _to_tree(ns, value)
    return value


def _to_output(value, kind):
    if kind == "ListNode":
        return _from_list(value)
    if kind == "TreeNode":
        return _from_tree(value)
    return value


def _user_line(exc):
    """Linha do código do usuário onde o erro aconteceu, se houver."""
    for frame in reversed(traceback.extract_tb(exc.__traceback__)):
        if frame.filename == FILENAME:
            return frame.lineno
    return None


def _describe(exc):
    line = _user_line(exc)
    where = f" (linha {line})" if line else ""
    return f"{type(exc).__name__}: {exc}{where}"


def _jsonable(value):
    """Valor que atravessa o JSON; o que não der vira texto, e a comparação falha."""
    try:
        return json.loads(json.dumps(value, allow_nan=False))
    except (TypeError, ValueError):
        return repr(value)


def run(code, fn, params_json, returns, mutates_json, cases_json):
    params = json.loads(params_json)
    mutates = json.loads(mutates_json)
    cases = json.loads(cases_json)
    ns = {"__name__": "__main__"}
    exec(PRELUDE, ns)
    try:
        exec(compile(code, FILENAME, "exec"), ns)
    except SyntaxError as exc:
        return json.dumps({"fatal": f"Erro de sintaxe na linha {exc.lineno}: {exc.msg}"})
    except Exception as exc:
        return json.dumps({"fatal": _describe(exc)})

    def resolve():
        solution = ns.get("Solution")
        if isinstance(solution, type) and hasattr(solution, fn):
            return getattr(solution(), fn)
        if callable(ns.get(fn)):
            return ns[fn]
        return None

    if resolve() is None:
        return json.dumps(
            {"fatal": f"Não encontrei o método {fn}. Mantenha o nome da assinatura (classe Solution)."}
        )

    results = []
    for raw in cases:
        args = [_to_input(ns, copy.deepcopy(v), params[i]) for i, v in enumerate(raw)]
        buffer = io.StringIO()
        stdout = sys.stdout
        sys.stdout = buffer
        start = time.perf_counter()
        try:
            result = resolve()(*args)
            ms = (time.perf_counter() - start) * 1000
            if mutates is None:
                value = _to_output(result, returns)
            else:
                value = _to_output(args[mutates], params[mutates])
            item = {"ms": ms}
            if value is not None or returns == "void":
                item["output"] = _jsonable(value)
            results.append(item)
        except RecursionError as exc:
            line = _user_line(exc)
            where = f" (linha {line})" if line else ""
            message = f"RecursionError: recursão profunda demais{where}"
            results.append({"error": message, "ms": (time.perf_counter() - start) * 1000})
        except Exception as exc:
            results.append({"error": _describe(exc), "ms": (time.perf_counter() - start) * 1000})
        finally:
            sys.stdout = stdout
        results[-1]["logs"] = buffer.getvalue().rstrip("\n")[:MAX_LOG]
    return json.dumps({"results": results})
