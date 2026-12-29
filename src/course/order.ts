import type { Locale } from "../i18n/locale";
import type { CourseModule } from "./validate";

export type CourseItem = {
  kind: "lesson" | "lab" | "quiz";
  moduleId: string;
  /** Lesson ID, graded lab ID, or module ID for a quiz. */
  id: string;
  /** Address without a language prefix. */
  path: string;
  minutes: number;
};

/** What a component in the browser needs to refer to an item and link to it. */
export type ItemLink = Pick<CourseItem, "kind" | "moduleId" | "id"> & { href: string; title: string; lang: Locale };

export function sortModules<T extends { order: number }>(modules: T[]): T[] {
  return modules.toSorted((a, b) => a.order - b.order);
}

export function moduleItems(module: CourseModule): CourseItem[] {
  const base = `/learn/${module.id}`;
  return [
    ...module.lessons.map(({ id, minutes }) => ({
      kind: "lesson" as const,
      moduleId: module.id,
      id,
      path: `${base}/${id}/`,
      minutes,
    })),
    { kind: "lab", moduleId: module.id, path: `${base}/lab/`, ...module.gradedLab },
    { kind: "quiz", moduleId: module.id, id: module.id, path: `${base}/quiz/`, ...module.quiz },
  ];
}

/** Every lesson, graded lab, and quiz in teaching order. */
export function courseItems(modules: CourseModule[]): CourseItem[] {
  return sortModules(modules).flatMap(moduleItems);
}

export function neighbors(items: CourseItem[], path: string): { previous?: CourseItem; next?: CourseItem } {
  const index = items.findIndex((item) => item.path === path);
  if (index === -1) throw new Error(`No course item at ${path}`);
  return { previous: items[index - 1], next: items[index + 1] };
}
