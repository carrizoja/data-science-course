import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { copyPyodide, downloadPackages } from "../../../scripts/copy-pyodide.mjs";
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

describe("package files", () => {
  const contents: Record<string, string> = { "one.whl": "first", "two.whl": "second", "other.whl": "not needed" };
  const entry = (file: string, depends: string[] = []) => ({
    file_name: file,
    depends,
    sha256: createHash("sha256").update(contents[file]!).digest("hex"),
  });
  const lock = {
    info: {},
    packages: { one: entry("one.whl", ["two"]), two: entry("two.whl"), other: entry("other.whl") },
  };
  let requests: string[];
  const server = (changes: Record<string, Response> = {}) => async (url: string) => {
    requests.push(url);
    const file = url.split("/").at(-1)!;
    return changes[file]?.clone() ?? new Response(contents[file]);
  };
  beforeEach(() => {
    requests = [];
  });

  test("packages are downloaded with the packages they need, for the pinned version", async () => {
    await downloadPackages(folder, ["one"], lock, server());
    expect((await readdir(folder)).toSorted()).toEqual(["one.whl", "two.whl"]);
    expect(await readFile(join(folder, "one.whl"), "utf8")).toBe("first");
    expect(requests.every((url) => url.startsWith("https://") && url.includes(`/v${version}/`))).toBe(true);
  });

  test("only missing and damaged files are downloaded", async () => {
    await writeFile(join(folder, "one.whl"), "first");
    await writeFile(join(folder, "two.whl"), "secon");
    await downloadPackages(folder, ["one"], lock, server());
    expect(requests).toHaveLength(1);
    expect(await readFile(join(folder, "two.whl"), "utf8")).toBe("second");
  });

  test("a download is tried three times before it fails", async () => {
    const answers = [new Response("", { status: 503 }), new Response("sec")];
    const recovering = async (url: string) => {
      requests.push(url);
      if (requests.length === 3) throw new Error("Connection lost");
      return answers[requests.length - 1] ?? new Response("second");
    };
    await expect(downloadPackages(folder, ["two"], lock, recovering, 0)).rejects.toThrow(/two\.whl.*Connection lost/);
    await downloadPackages(folder, ["two"], lock, recovering, 0);
    expect(requests).toHaveLength(4);
    expect(await readdir(folder)).toEqual(["two.whl"]);
  });

  test("a file with the wrong contents is rejected and not kept", async () => {
    const changed = server({ "two.whl": new Response("changed") });
    await expect(downloadPackages(folder, ["two"], lock, changed, 0)).rejects.toThrow(/two\.whl.*contents/);
    expect(await readdir(folder)).toEqual([]);
  });

  test("a failed download is reported", async () => {
    const down = server({ "two.whl": new Response("", { status: 503 }) });
    await expect(downloadPackages(folder, ["two"], lock, down, 0)).rejects.toThrow(/two\.whl.*503/);
    expect(await readdir(folder)).toEqual([]);
  });

  test("a package that Pyodide does not have is reported", async () => {
    await expect(downloadPackages(folder, ["three"], lock, server())).rejects.toThrow(/three/);
  });
});
