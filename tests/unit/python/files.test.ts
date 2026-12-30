import { loadPyodide } from "pyodide";
import { beforeAll, expect, test } from "vitest";
import { createRunner, type PythonRunner } from "../../../src/python/runtime";

let python: PythonRunner;
beforeAll(async () => {
  python = createRunner(await loadPyodide());
}, 60_000);

const files = { "sales.csv": "city,units\nBogotá,3\n" };
const show = 'print(open("sales.csv").read(), end="")';

function run(code: string, given?: Record<string, string>) {
  let output = "";
  const { error } = python.run(code, (text) => (output += text), given);
  return { output, error };
}
const check = (code: string, checks: string, given?: Record<string, string>) =>
  python.check(code, checks, () => {}, given).checks;

test("code opens the exercise's files by name", () => {
  expect(run(show, files)).toEqual({ output: files["sales.csv"], error: null });
  const rows = 'import csv\nwith open("sales.csv") as file:\n    for row in csv.DictReader(file):\n        print(row["city"])';
  expect(run(rows, files)).toEqual({ output: "Bogotá\n", error: null });
});

test("every run starts with the original files only", () => {
  const change = 'open("sales.csv", "w").write("changed")\nopen("extra.txt", "w").write("x")\nimport os\nos.mkdir("folder")\nos.chdir("folder")';
  expect(run(change, files).error).toBeNull();
  expect(run(show, files).output).toBe(files["sales.csv"]);
  expect(run('import os\nprint(os.listdir("."))', files).output).toBe("['sales.csv']\n");
});

test("an exercise cannot open the files of another one", () => {
  run(show, files);
  expect(run(show).error).toMatchObject({ type: "FileNotFoundError", line: 1 });
});

const count = 'lines = open("sales.csv").read().split()\nprint(len(lines))';

test("checks can run the code with other file contents, so copied answers fail", () => {
  const checks = `
def counts_lines(result):
    return result.output == "2\\n" and result.rerun_with_files({"sales.csv": "a\\nb\\nc"}).output == "3\\n"
`;
  expect(check(count, checks, files)).toMatchObject([{ passed: true }]);
  expect(check("print(2)", checks, files)).toMatchObject([{ passed: false }]);
});

test("rerun and each new check start with the original files", () => {
  const code = 'def size():\n    return len(open("sales.csv").read())\nstart = 1\nopen("sales.csv", "a").write("more")';
  const checks = `
def changes_files(result):
    return result.rerun_with_files({"sales.csv": ""}).variables["size"]() == 4

def original_again(result):
    return result.variables["size"]() == ${files["sales.csv"].length}

def rerun_too(result):
    return result.rerun(start=2).variables["size"]() == ${files["sales.csv"].length + 4}
`;
  expect(check(code, checks, files).map(({ passed }) => passed)).toEqual([true, true, true]);
});

test("a check that names an unknown file is reported", () => {
  const checks = 'def typo(result):\n    return result.rerun_with_files({"sale.csv": ""}).output == ""';
  expect(check(count, checks, files)).toMatchObject([
    { passed: false, problem: { type: "check-error", name: expect.stringContaining("sale.csv") } },
  ]);
});

test("an error with other file contents is shown as the student's error", () => {
  const code = 'units = int(open("sales.csv").read().split(",")[2])';
  const checks = 'def skips_empty(result):\n    return result.rerun_with_files({"sales.csv": "city,units,"}).variables["units"] == 0';
  expect(check(code, checks, { "sales.csv": "a,b,3" })).toMatchObject([
    { passed: false, problem: { type: "student-error", error: { type: "ValueError", line: 1 } } },
  ]);
});
