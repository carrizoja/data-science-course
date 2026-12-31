import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { codeExtension, labDatabase, readLabFiles } from "../../../src/course/lab-files";
import { labSchema } from "../../../src/course/schema";
import type { CheckProblem, PythonRunner } from "../../../src/python/runtime";

function describe(problem: CheckProblem): string {
  const detail = problem.type === "student-error" ? `${problem.error.type}: ${problem.error.message}` : problem.name;
  return `${problem.type}: ${detail}`;
}

/**
 * Proves that a lab can be solved and that its checks work. Returns one message per
 * problem. Next to its solution and starter code, each lab needs other correct
 * solutions in `accepted/` and wrong answers in `rejected/`.
 */
export async function verifyLab(python: PythonRunner, folder: string): Promise<string[]> {
  const problems: string[] = [];
  const read = (path: string) => readFile(join(folder, path), "utf8");
  const checks = await read("checks.py");
  const lab = labSchema.parse(JSON.parse(await read("lab.json")));
  const extension = codeExtension(lab);
  const files = await readLabFiles(folder);
  const { database } = labDatabase(lab, files);
  const ids = new Set<string>();

  const expectPass = async (path: string) => {
    const result = python.check(await read(path), checks, () => {}, files, database);
    if (result.error) return problems.push(`${path} fails: ${result.error.type}: ${result.error.message}`);
    for (const { id, passed, problem } of result.checks) {
      ids.add(id);
      if (!passed) problems.push(`${path} does not pass ${id}${problem ? ` (${describe(problem)})` : ""}`);
    }
  };
  const expectFailure = async (path: string) => {
    const result = python.check(await read(path), checks, () => {}, files, database);
    if (result.error && path !== `starter.${extension}`) {
      return problems.push(`${path} fails before its checks run: ${result.error.type}: ${result.error.message}`);
    }
    if (!result.error && result.checks.every(({ passed }) => passed)) problems.push(`${path} passes every check`);
  };

  await expectPass(`solution.${extension}`);
  await expectFailure(`starter.${extension}`);
  for (const [name, verify] of [
    ["accepted", expectPass],
    ["rejected", expectFailure],
  ] as const) {
    const files = (await readdir(join(folder, name)).catch(() => [])).filter((file) => file.endsWith(`.${extension}`));
    if (files.length === 0) problems.push(`${name}/ has no .${extension} files`);
    for (const file of files.toSorted()) await verify(`${name}/${file}`);
  }

  const messages = Object.keys(lab.messages);
  for (const id of ids) if (!messages.includes(id)) problems.push(`lab.json has no message for ${id}`);
  for (const id of messages) if (!ids.has(id)) problems.push(`the message ${id} has no check`);
  return problems;
}
