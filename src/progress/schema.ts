import { z } from "astro/zod";

export const progressVersion = 1;

const date = z.iso.datetime();

/**
 * The saved format, also used for exported files. Changing it needs a new
 * version number, and later versions must still read version 1.
 */
export const progressSchema = z.strictObject({
  version: z.literal(progressVersion),
  /** Completion date, keyed by `<module>/<lesson>`. */
  lessons: z.record(z.string(), date),
  /** Practice exercises and graded labs, keyed by lab ID. */
  labs: z.record(
    z.string(),
    z.strictObject({
      attempted: z.boolean(),
      passedAt: date.optional(),
      /** The student's code, once it differs from the starter code. */
      code: z.string().optional(),
    }),
  ),
  /** Keyed by module ID. */
  quizzes: z.record(
    z.string(),
    z.strictObject({
      /** Percentage of correct answers, not rounded. */
      bestScore: z.number().min(0).max(100),
      passedAt: date.optional(),
    }),
  ),
});

export type Progress = z.infer<typeof progressSchema>;

export function emptyProgress(): Progress {
  return { version: progressVersion, lessons: {}, labs: {}, quizzes: {} };
}

export type ProgressProblem = "invalid" | "unsupported";
export type ParsedProgress = { ok: true; progress: Progress } | { ok: false; reason: ProgressProblem };

/** Reads saved or exported progress. */
export function parseProgress(text: string): ParsedProgress {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, reason: "invalid" };
  }
  const result = progressSchema.safeParse(data);
  if (result.success) return { ok: true, progress: result.data };
  const version = typeof data === "object" && data !== null && "version" in data ? data.version : undefined;
  const unsupported = typeof version === "number" && version !== progressVersion;
  return { ok: false, reason: unsupported ? "unsupported" : "invalid" };
}
