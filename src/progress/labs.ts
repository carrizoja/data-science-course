import type { Progress } from "./schema";

type Lab = Progress["labs"][string];

/** Saves the student's code. The starter code is not stored, so later corrections to it reach the student. */
export function saveCode(progress: Progress, id: string, code: string, starter: string): Progress {
  const { [id]: lab = { attempted: false }, ...labs } = progress.labs;
  const { code: _, ...rest } = lab;
  const next: Lab = code === starter ? rest : { ...rest, code };
  if (next.attempted || next.passedAt || next.code !== undefined) labs[id] = next;
  return { ...progress, labs };
}

/** Records a finished check. A pass is never removed. */
export function recordCheck(progress: Progress, id: string, passed: boolean, date: string): Progress {
  const lab: Lab = { ...progress.labs[id], attempted: true };
  if (passed) lab.passedAt ??= date;
  return { ...progress, labs: { ...progress.labs, [id]: lab } };
}
