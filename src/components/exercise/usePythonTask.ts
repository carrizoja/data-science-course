import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Outcome, PythonClient, RunEvents } from "../../python/client";
import type { CheckResult, RunResult } from "../../python/runtime";
import type { ExerciseData } from "./Exercise";

export type Action = "run" | "check";
export type TaskResult = { action: Action; code: string; outcome: Outcome<RunResult | CheckResult> };

const longRun = 10_000;

/** Runs and checks code for one exercise, and keeps what the page shows about it. */
export function usePythonTask(
  python: PythonClient,
  { checks, files, packages, database }: Pick<ExerciseData, "checks" | "files" | "packages" | "database">,
) {
  const busy = useSyncExternalStore(python.subscribe, () => python.busy, () => false);
  const [phase, setPhase] = useState<"idle" | "loading" | "running" | "long">("idle");
  const [output, setOutput] = useState({ text: "", cut: false });
  const [result, setResult] = useState<TaskResult>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function start(action: Action, code: string): Promise<TaskResult | undefined> {
    if (python.busy) return undefined;
    setPhase("running");
    setOutput({ text: "", cut: false });
    setResult(undefined);

    // Output can arrive in thousands of pieces, so the page updates once per frame.
    let received = { text: "", cut: false };
    let frame: number | undefined;
    const showOutput = () => {
      frame = undefined;
      setOutput(received);
    };
    const events: RunEvents = {
      onLoading: () => setPhase("loading"),
      onStart: () => {
        setPhase("running");
        timer.current = setTimeout(() => setPhase("long"), longRun);
      },
      onOutput: (text, cut) => {
        received = { text: received.text + text, cut };
        frame ??= requestAnimationFrame(showOutput);
      },
    };
    const outcome = await (action === "run"
      ? python.run(code, events, files, packages, database)
      : python.check(code, checks, events, files, packages, database));

    clearTimeout(timer.current);
    if (frame !== undefined) cancelAnimationFrame(frame);
    showOutput();
    setPhase("idle");
    const finished = { action, code, outcome };
    setResult(finished);
    return finished;
  }

  return { phase, busy, output, result, start };
}
