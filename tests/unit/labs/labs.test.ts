import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, expect, test } from "vitest";
import { labSchema } from "../../../src/course/schema";
import type { PythonRunner } from "../../../src/python/runtime";
import { loadPython } from "../python/load";
import { verifyLab } from "./verify";

/** Python with each set of packages, so that a lab that forgets to declare a package fails. */
const pythons = new Map<string, PythonRunner>();
beforeAll(async () => {
  for (const packages of [[], ["numpy"], ["pandas"]] as const) {
    pythons.set(packages.join(), await loadPython([...packages]));
  }
}, 120_000);

function pythonFor(folder: string): PythonRunner {
  const { packages = [] } = labSchema.parse(JSON.parse(readFileSync(join(folder, "lab.json"), "utf8")));
  // pandas brings NumPy with it.
  return pythons.get(packages.includes("pandas") ? "pandas" : packages.join())!;
}

const labs = ["src/content/labs", "tests/fixtures/content/labs"]
  .filter((folder) => existsSync(folder))
  .flatMap((folder) => readdirSync(folder).map((id) => join(folder, id)));

test.each(labs)("%s can be solved, and wrong answers do not pass", async (folder) => {
  expect(await verifyLab(pythonFor(folder), folder)).toEqual([]);
});

test("a lab that does not declare its package is reported", async () => {
  const problems = await verifyLab(pythons.get("")!, "tests/fixtures/content/labs/pandas-practice");
  expect(problems[0]).toMatch(/solution\.py fails: ModuleNotFoundError/);
});

test("a broken lab is reported", async () => {
  expect(await verifyLab(pythonFor("tests/fixtures/labs/broken"), "tests/fixtures/labs/broken")).toEqual([
    "solution.py does not pass says-fail",
    "accepted/other.py fails: NameError: name 'scre' is not defined. Did you mean: 'score'?",
    "rejected/correct.py passes every check",
    "rejected/crashes.py fails before its checks run: NameError: name 'scre' is not defined",
    "lab.json has no message for says-fail",
    "the message says-pass-twice has no check",
  ]);
});
