import { loadPyodide } from "pyodide";
import { beforeAll, expect, test } from "vitest";
import { ui } from "../../../src/i18n";
import { explainError } from "../../../src/python/explain";
import { createRunner, type PythonRunner } from "../../../src/python/runtime";

let python: PythonRunner;
beforeAll(async () => {
  python = createRunner(await loadPyodide());
}, 60_000);

test.each([
  ["syntax", 'print("Hi"'],
  ["indentation", "if True:\nprint(1)"],
  ["indentation", "if True:\n\tx = 1\n        y = 2"],
  ["name", "print(nme)"],
  ["name", "def f():\n    x += 1\nf()"],
  ["type", '"a" + 1'],
  ["arguments", "def f(a, b):\n    return a\nf(1)"],
  ["arguments", "def f():\n    return 1\nf(1)"],
  ["value", 'int("a")'],
  ["index", "[1][5]"],
  ["division", "1 / 0"],
  ["input", "input()"],
  ["key", '{"units": 1}["Units"]'],
  ["file", 'open("sale.csv")'],
  ["attribute", '"a".lowr()'],
  ["attribute", "print().strip()"],
  ["module", "import cvs"],
  ["module", "from csv import DictRead"],
] as const)("a real %s error is explained in both languages (%#)", (kind, code) => {
  const { error } = python.run(code, () => {});
  for (const text of [ui.en, ui.es]) {
    expect(text.errors[kind]).toBeTruthy();
    expect(explainError(error!, text)).toBe(text.errors[kind]);
  }
});

test("other errors have no explanation", () => {
  expect(explainError(python.run("assert False", () => {}).error!, ui.en)).toBeUndefined();
});
