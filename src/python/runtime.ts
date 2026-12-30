import type { PyodideInterface } from "pyodide";
import runnerSource from "./runner.py?raw";

export type PythonError = {
  /** Name of the Python exception, or `InputNotSupported` when code calls `input()`. */
  type: string;
  message: string;
  /** Line in the student's code, if the error comes from there. */
  line: number | null;
};

export type RunResult = { error: PythonError | null };

export type CheckProblem =
  /** The code no longer has a variable that the check needs. */
  | { type: "missing-variable"; name: string }
  /** The check itself failed. Usually the value has an unexpected type. */
  | { type: "check-error"; name: string }
  /** The student's code failed while the check called one of its functions or ran it again. */
  | { type: "student-error"; error: PythonError };

export type CheckReport = {
  /** Key of the check's text in `lab.json`. */
  id: string;
  passed: boolean;
  problem: CheckProblem | null;
};

/** `checks` is empty when the code failed, because then nothing was checked. */
export type CheckResult = RunResult & { checks: CheckReport[] };

/** Receives output as it is printed. `cut` is true once the output limit is reached. */
export type OutputListener = (text: string, cut: boolean) => void;

export type PythonRunner = {
  run(code: string, onOutput: OutputListener): RunResult;
  check(code: string, checks: string, onOutput: OutputListener): CheckResult;
};

/** Prepares Python to run student code. Works the same in the worker and in Node.js tests. */
export function createRunner(pyodide: PyodideInterface): PythonRunner {
  const namespace = pyodide.runPython("{'__name__': 'runner'}");
  pyodide.runPython(runnerSource, { globals: namespace, filename: "runner.py" });
  const [run, check] = [namespace.get("run"), namespace.get("check")];
  return {
    run: (code, onOutput) => JSON.parse(run(code, onOutput)),
    check: (code, checks, onOutput) => JSON.parse(check(code, checks, onOutput)),
  };
}
