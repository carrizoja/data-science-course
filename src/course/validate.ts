import type { Locale } from "../i18n/locale";
import type { LabData, ModuleData, QuizData } from "./schema";

export type CourseModule = ModuleData & { id: string };

export type CourseData = {
  modules: CourseModule[];
  lessons: { locale: Locale; moduleId: string; lessonId: string; body: string }[];
  labs: (LabData & { id: string })[];
  quizzes: (QuizData & { id: string })[];
};

/** Returns the IDs of the exercises a lesson contains, in order. */
export function exerciseIds(body: string): string[] {
  return [...body.matchAll(/<Exercise\s+id="([^"]+)"/g)].map((match) => match[1]!);
}

/** Finds text that has English but not the given language, and returns where it is. */
function missingText(value: unknown, locale: Locale, path: string[] = []): string[] {
  if (typeof value !== "object" || value === null) return [];
  if ("en" in value) return locale in value ? [] : [path.join(".")];
  return Object.entries(value).flatMap(([key, child]) => missingText(child, locale, [...path, key]));
}

/**
 * Checks rules that span several files, which schemas cannot check on their own.
 * Returns one message per problem, or an empty list when the course is complete.
 */
export function validateCourse(course: CourseData): string[] {
  const problems: string[] = [];
  const usedLabs = new Set<string>();
  const orders = new Map<number, string>();
  const findLab = (id: string) => course.labs.find((lab) => lab.id === id);

  const reportMissingText = (label: string, value: unknown, module: CourseModule) => {
    for (const locale of module.locales) {
      for (const path of missingText(value, locale)) {
        problems.push(`${label}: ${path} has no "${locale}" text`);
      }
    }
  };

  for (const module of course.modules) {
    const sameOrder = orders.get(module.order);
    if (sameOrder) problems.push(`Modules ${sameOrder} and ${module.id} both have order ${module.order}`);
    orders.set(module.order, module.id);
    reportMissingText(`module ${module.id}`, module, module);

    for (const { id } of module.lessons) {
      const label = `lesson ${module.id}/${id}`;
      const files = course.lessons.filter((lesson) => lesson.moduleId === module.id && lesson.lessonId === id);
      for (const locale of module.locales) {
        if (!files.some((file) => file.locale === locale)) problems.push(`${label} has no "${locale}" file`);
      }

      const exercises = files.map((file) => exerciseIds(file.body));
      if (exercises.some((ids) => ids.length === 0)) problems.push(`${label} has no exercise`);
      if (new Set(exercises.map((ids) => ids.join())).size > 1) {
        problems.push(`${label} must have the same exercises in every language`);
      }
      for (const labId of new Set(exercises.flat())) {
        const lab = findLab(labId);
        usedLabs.add(labId);
        if (!lab) problems.push(`${label}: exercise ${labId} does not exist`);
        else if (lab.kind !== "practice") problems.push(`${label}: exercise ${labId} must be a practice lab`);
        else reportMissingText(`lab ${labId}`, lab, module);
      }
    }

    const gradedLab = findLab(module.gradedLab.id);
    usedLabs.add(module.gradedLab.id);
    if (!gradedLab) problems.push(`module ${module.id}: graded lab ${module.gradedLab.id} does not exist`);
    else if (gradedLab.kind !== "graded") problems.push(`module ${module.id}: lab ${gradedLab.id} must be graded`);
    else reportMissingText(`lab ${gradedLab.id}`, gradedLab, module);

    const quiz = course.quizzes.find((entry) => entry.id === module.id);
    if (!quiz) {
      problems.push(`module ${module.id} has no quiz`);
    } else {
      reportMissingText(`quiz ${quiz.id}`, quiz, module);
      const lessonIds = module.lessons.map((lesson) => lesson.id);
      for (const id of lessonIds) {
        if (!quiz.questions.some((question) => question.lesson === id)) {
          problems.push(`quiz ${quiz.id} has no question about lesson ${id}`);
        }
      }
      for (const question of quiz.questions) {
        if (!lessonIds.includes(question.lesson)) {
          problems.push(`quiz ${quiz.id}: question ${question.id} refers to unknown lesson ${question.lesson}`);
        }
      }
    }
  }

  for (const { locale, moduleId, lessonId } of course.lessons) {
    const module = course.modules.find((entry) => entry.id === moduleId);
    if (!module?.lessons.some((lesson) => lesson.id === lessonId)) {
      problems.push(`lesson file ${locale}/${moduleId}/${lessonId} is not listed in a module`);
    }
  }
  for (const { id } of course.labs) {
    if (!usedLabs.has(id)) problems.push(`lab ${id} is not used`);
  }
  for (const { id } of course.quizzes) {
    if (!course.modules.some((module) => module.id === id)) problems.push(`quiz ${id} does not belong to a module`);
  }

  return problems;
}
