import type { CourseItem } from "../course/order";
import type { Progress } from "./schema";

type ItemReference = Pick<CourseItem, "kind" | "moduleId" | "id">;

/** Lesson IDs are unique only inside a module. */
export function lessonKey(moduleId: string, lessonId: string): string {
  return `${moduleId}/${lessonId}`;
}

export function isCompleted({ kind, moduleId, id }: ItemReference, progress: Progress): boolean {
  if (kind === "lesson") return progress.lessons[lessonKey(moduleId, id)] !== undefined;
  const results = kind === "lab" ? progress.labs : progress.quizzes;
  return results[id]?.passedAt !== undefined;
}

/**
 * Required items that remain, in the order given. A module is completed when none
 * of its items remain. The first one is where a student continues.
 */
export function unfinishedItems<T extends ItemReference>(items: T[], progress: Progress): T[] {
  return items.filter((item) => !isCompleted(item, progress));
}

export function hasProgress({ lessons, labs, quizzes }: Progress): boolean {
  return [lessons, labs, quizzes].some((entries) => Object.keys(entries).length > 0);
}
