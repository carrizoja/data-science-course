import type { PyodideInterface } from "pyodide";
import { withDependencies, type PackageName } from "./packages";
import runnerSource from "./runner.py?raw";

export type PythonError = {
  /** Name of the Python exception, or `InputNotSupported` when code calls `input()`. */
  type: string;
  message: string;
  /** Line in the student's code, if the error comes from there. */
  line: number | null;
  /** The package whose own code raised the error. */
  library?: PackageName;
};

/** Something the code did that is not an error, but probably not what the student wanted. */
export type Notice =
  /** The line changed a copy of a table, so the table is still the same. */
  { type: "ignored-change"; line: number };

export type RunResult = { error: PythonError | null; notices: Notice[] };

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

/** Text of each data file of an exercise, by file name. */
export type DataFiles = Record<string, string>;

export type PythonRunner = {
  /** Loads packages that are not ready yet. Rejects if one cannot be downloaded or imported. */
  load(packages: readonly PackageName[]): Promise<void>;
  run(code: string, onOutput: OutputListener, files?: DataFiles): RunResult;
  check(code: string, checks: string, onOutput: OutputListener, files?: DataFiles): CheckResult;
};

/** Prepares Python to run student code. Works the same in the worker and in Node.js tests. */
export function createRunner(pyodide: PyodideInterface): PythonRunner {
  const namespace = pyodide.runPython("{'__name__': 'runner'}");
  pyodide.runPython(runnerSource, { globals: namespace, filename: "runner.py" });
  const [run, check] = [namespace.get("run"), namespace.get("check")];
  const loaded = new Set<PackageName>();
  return {
    async load(packages) {
      const missing = packages.filter((name) => !loaded.has(name));
      if (missing.length === 0) return;
      await pyodide.loadPackage(missing, { messageCallback: () => {}, errorCallback: console.error });
      // Pyodide does not reject when a file is damaged, but then the import fails. Importing here also
      // keeps the seconds it takes the first time out of the student's run.
      for (const name of missing) pyodide.pyimport(name).destroy();
      withDependencies(missing).forEach((name) => loaded.add(name));
    },
    run: (code, onOutput, files = {}) => JSON.parse(run(code, onOutput, JSON.stringify(files))),
    check: (code, checks, onOutput, files = {}) =>
      JSON.parse(check(code, checks, onOutput, JSON.stringify(files))),
  };
}
