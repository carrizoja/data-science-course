import type { CheckResult, DataFiles, OutputListener, RunResult } from "./runtime";
import type { WorkerMessage, WorkerRequest } from "./worker";

export type RunEvents = {
  /** Python is being downloaded and prepared. Not called when it is already loaded. */
  onLoading?: () => void;
  /** The code itself starts running. */
  onStart?: () => void;
  onOutput?: OutputListener;
};

export type Outcome<Result> =
  | { status: "finished"; result: Result }
  | { status: "stopped" }
  /** Python could not be downloaded. Running again retries. */
  | { status: "load-failed" }
  /** Python stopped working, for example because memory ran out. Running again starts a new one. */
  | { status: "crashed" };

export type PythonClient = {
  readonly busy: boolean;
  /** Calls the listener when `busy` changes. Returns a function that unsubscribes. */
  subscribe(listener: () => void): () => void;
  /** The code can open `files`, and no other files, by name. */
  run(code: string, events?: RunEvents, files?: DataFiles): Promise<Outcome<RunResult>>;
  check(code: string, checks: string, events?: RunEvents, files?: DataFiles): Promise<Outcome<CheckResult>>;
  /** Ends the current run or check, even in an endless loop. Does nothing when idle. */
  stop(): void;
};

/** Runs Python in one web worker, which is created on first use and replaced after a stop or failure. */
export function createPythonClient(): PythonClient {
  let worker: Worker | undefined;
  let loaded = false;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());
  let finish: ((outcome: Outcome<RunResult | CheckResult>) => void) | undefined;

  function start(request: WorkerRequest, events: RunEvents): Promise<Outcome<RunResult | CheckResult>> {
    if (finish) throw new Error("Python is already running code");
    worker ??= new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
    const current = worker;

    return new Promise((resolve) => {
      finish = (outcome) => {
        finish = undefined;
        current.onmessage = current.onerror = null;
        if (outcome.status !== "finished") {
          current.terminate();
          worker = undefined;
          loaded = false;
        }
        notify();
        resolve(outcome);
      };
      current.onmessage = ({ data }: MessageEvent<WorkerMessage>) => {
        switch (data.type) {
          case "started":
            loaded = true;
            return events.onStart?.();
          case "output":
            return events.onOutput?.(data.text, data.cut);
          case "finished":
            return finish?.({ status: "finished", result: data.result });
          default:
            return finish?.({ status: data.type });
        }
      };
      // The worker's own script did not load, or something failed outside its error handling.
      current.onerror = () => finish?.({ status: loaded ? "crashed" : "load-failed" });
      notify();
      if (!loaded) events.onLoading?.();
      current.postMessage(request);
    });
  }

  return {
    get busy() {
      return finish !== undefined;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    run: (code, events = {}, files = {}) => start({ code, files }, events),
    check: (code, checks, events = {}, files = {}) =>
      start({ code, checks, files }, events) as Promise<Outcome<CheckResult>>,
    stop: () => finish?.({ status: "stopped" }),
  };
}

/** Shared by all exercises on a page, so only one runs at a time. */
export const python = createPythonClient();
