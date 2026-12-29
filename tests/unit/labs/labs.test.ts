import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { loadPyodide } from "pyodide";
import { beforeAll, expect, test } from "vitest";
import { createRunner, type PythonRunner } from "../../../src/python/runtime";
import { verifyLab } from "./verify";

let python: PythonRunner;
beforeAll(async () => {
  python = createRunner(await loadPyodide());
}, 60_000);

const labs = ["src/content/labs", "tests/fixtures/content/labs"]
  .filter((folder) => existsSync(folder))
  .flatMap((folder) => readdirSync(folder).map((id) => join(folder, id)));

test.each(labs)("%s can be solved, and wrong answers do not pass", async (folder) => {
  expect(await verifyLab(python, folder)).toEqual([]);
});

test("a broken lab is reported", async () => {
  expect(await verifyLab(python, "tests/fixtures/labs/broken")).toEqual([
    "solution.py does not pass says-fail",
    "accepted/other.py fails: NameError: name 'scre' is not defined. Did you mean: 'score'?",
    "rejected/correct.py passes every check",
    "rejected/crashes.py fails before its checks run: NameError: name 'scre' is not defined",
    "lab.json has no message for says-fail",
    "the message says-pass-twice has no check",
  ]);
});
