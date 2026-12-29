import type { Progress } from "./schema";

/** Percentage of correct answers needed to pass a quiz. */
export const passingScore = 70;

/** Percentage of correct answers, not rounded, so it compares with `passingScore` directly. */
export function scoreQuiz(correct: number, total: number): number {
  return (correct * 100) / total;
}

export function passesQuiz(score: number): boolean {
  return score >= passingScore;
}

/** Keeps the best score and the date of the first passing attempt. */
export function recordQuiz(progress: Progress, id: string, score: number, date: string): Progress {
  const previous = progress.quizzes[id];
  const bestScore = Math.max(previous?.bestScore ?? 0, score);
  const passedAt = previous?.passedAt ?? (passesQuiz(score) ? date : undefined);
  const quiz = passedAt === undefined ? { bestScore } : { bestScore, passedAt };
  return { ...progress, quizzes: { ...progress.quizzes, [id]: quiz } };
}
