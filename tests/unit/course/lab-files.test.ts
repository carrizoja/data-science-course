import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { readLabFiles } from "../../../src/course/lab-files";

let lab: string;
beforeEach(async () => {
  lab = await mkdtemp(join(tmpdir(), "lab-"));
});
afterEach(() => rm(lab, { recursive: true }));

async function add(name: string, contents: string | Uint8Array = "a,b\n1,2\n") {
  await mkdir(join(lab, "files"), { recursive: true });
  await writeFile(join(lab, "files", name), contents);
}

test("a lab without files is valid", async () => {
  expect(await readLabFiles(lab)).toEqual({});
});

test("files are read in name order, without changing their contents", async () => {
  await add("sales.csv", "city, units\nBogotá, 3\n\n");
  await add("notes_2-b.txt", "Hi");
  const files = await readLabFiles(lab);
  expect(files).toEqual({ "notes_2-b.txt": "Hi", "sales.csv": "city, units\nBogotá, 3\n\n" });
  expect(Object.keys(files)).toEqual(["notes_2-b.txt", "sales.csv"]);
});

test("the limits themselves are allowed", async () => {
  for (const name of ["a.csv", "b.csv", "c.csv"]) await add(name, "x".repeat(10_000));
  expect(Object.keys(await readLabFiles(lab))).toHaveLength(3);
});

test.each(["Sales.csv", "my sales.csv", "sales.xlsx", "csv.py", ".csv", ".DS_Store"])("the name %s is rejected", async (name) => {
  await add(name);
  await expect(readLabFiles(lab)).rejects.toThrow(`files/${name}`);
});

test("too many files, large files, and files that are not UTF-8 are rejected", async () => {
  for (const name of ["a.csv", "b.csv", "c.csv", "d.csv"]) await add(name);
  await expect(readLabFiles(lab)).rejects.toThrow(/at most 3/);
  await rm(join(lab, "files"), { recursive: true });
  await add("large.csv", "x".repeat(10_001));
  await expect(readLabFiles(lab)).rejects.toThrow(/large\.csv.*10,000 bytes/);
  await rm(join(lab, "files"), { recursive: true });
  await add("latin.csv", new Uint8Array([0x42, 0xe1]));
  await expect(readLabFiles(lab)).rejects.toThrow(/latin\.csv.*UTF-8/);
});
