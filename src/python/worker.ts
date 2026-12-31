import { version } from "pyodide/package.json";
import { basePath } from "../config/base-path";
import type { PackageName } from "./packages";
import { createRunner, type CheckResult, type Database, type DataFiles, type PythonRunner, type RunResult } from "./runtime";

/** `checks` is the source of the lab's checks. Without it, the code only runs. */
export type WorkerRequest = {
  code: string;
  checks?: string;
  files: DataFiles;
  packages: PackageName[];
  database?: Database;
};

export type WorkerMessage =
  /** Python and the packages are ready, and the code starts. */
  | { type: "started" }
  | { type: "output"; text: string; cut: boolean }
  | { type: "finished"; result: RunResult | CheckResult }
  | { type: "load-failed" }
  | { type: "crashed" };

const send = (message: WorkerMessage) => self.postMessage(message);
let runner: PythonRunner | undefined;

async function load(): Promise<PythonRunner> {
  const indexURL = new URL(`${basePath}/pyodide/${version}/`, self.location.origin).href;
  const { loadPyodide }: typeof import("pyodide") = await import(/* @vite-ignore */ `${indexURL}pyodide.mjs`);
  return createRunner(await Promise.race([wasmFailure(), loadPyodide({ indexURL })]));
}

/**
 * Rejects if the WebAssembly file cannot be downloaded or compiled. Pyodide 314 only logs
 * that failure and never settles, so students would see the loading message forever.
 */
function wasmFailure(): Promise<never> {
  return new Promise((_, reject) => {
    const instantiate = WebAssembly.instantiateStreaming;
    WebAssembly.instantiateStreaming = (...args) => {
      const result = instantiate(...args);
      result.catch(reject);
      return result;
    };
  });
}

self.onmessage = async ({ data: { code, checks, files, packages, database } }: MessageEvent<WorkerRequest>) => {
  try {
    runner ??= await load();
    await runner.load(packages);
  } catch (error) {
    console.error(error);
    return send({ type: "load-failed" });
  }
  send({ type: "started" });
  try {
    const onOutput = (text: string, cut: boolean) => send({ type: "output", text, cut });
    const result =
      checks === undefined ? runner.run(code, onOutput, files, database) : runner.check(code, checks, onOutput, files, database);
    send({ type: "finished", result });
  } catch (error) {
    // Errors in student code are results. This is a failure of Python itself or of the lab's checks.
    console.error(error);
    send({ type: "crashed" });
  }
};
