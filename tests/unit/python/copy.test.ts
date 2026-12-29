import { mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { copyPyodide } from "../../../scripts/copy-pyodide.mjs";
import { version } from "pyodide/package.json";

const files = ["pyodide-lock.json", "pyodide.asm.mjs", "pyodide.asm.wasm", "pyodide.mjs", "python_stdlib.zip"];
let folder: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "pyodide-copy-"));
});
afterEach(() => rm(folder, { recursive: true }));

test("the core files are copied into a folder named after the version", async () => {
  await copyPyodide(folder);
  expect((await readdir(join(folder, version))).toSorted()).toEqual(files);
  const copied = await readFile(join(folder, version, "pyodide.asm.wasm"));
  expect(copied.equals(await readFile("node_modules/pyodide/pyodide.asm.wasm"))).toBe(true);
});

test("other versions are removed and incomplete files are replaced", async () => {
  await mkdir(join(folder, "1.0.0"));
  await mkdir(join(folder, version));
  await writeFile(join(folder, version, "pyodide.mjs"), "partial");
  await copyPyodide(folder);
  expect(await readdir(folder)).toEqual([version]);
  expect((await stat(join(folder, version, "pyodide.mjs"))).size).toBeGreaterThan(10_000);
});

test("files that are already there are not copied again", async () => {
  await copyPyodide(folder);
  const file = join(folder, version, "pyodide.asm.wasm");
  const before = (await stat(file)).mtimeMs;
  await copyPyodide(folder);
  expect((await stat(file)).mtimeMs).toBe(before);
});
