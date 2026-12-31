import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getCollection, getEntry, type CollectionEntry } from "astro:content";
import { localePath, pick, ui, type Locale } from "../i18n";
import type { ExerciseData } from "../components/exercise/Exercise";
import type { QuizData } from "../components/quiz/Quiz";
import { contentRoot } from "./content-root";
import { codeExtension, labDatabase, readLabFiles } from "./lab-files";
import { courseItems, sortModules, type CourseItem, type ItemLink } from "./order";
import type { LabData, QuizData as QuizContent } from "./schema";
import { validateCourse, type CourseData, type CourseModule } from "./validate";

export type Course = CourseData & { modules: CourseModule[] };

/** Loads the whole course and stops the build if any content is incomplete. */
export async function getCourse(): Promise<Course> {
  const [modules, lessons, labs, quizzes] = await Promise.all([
    getCollection("modules"),
    getCollection("lessons"),
    getCollection("labs"),
    getCollection("quizzes"),
  ]);
  const withId = <T extends { id: string; data: object }>(entry: T) => ({ id: entry.id, ...entry.data }) as T["data"] & { id: string };

  const course: Course = {
    modules: sortModules(modules.map(withId)),
    lessons: lessons.map((lesson) => {
      const [locale, moduleId, lessonId] = lesson.id.split("/") as [Locale, string, string];
      return { locale, moduleId, lessonId, body: lesson.body ?? "" };
    }),
    labs: labs.map(withId),
    quizzes: quizzes.map(withId),
  };

  const problems = validateCourse(course);
  if (problems.length > 0) throw new Error(`Course content has problems:\n- ${problems.join("\n- ")}`);
  return course;
}

/** Language in which a module's text is shown: the page language if available, otherwise English. */
export function contentLocale(module: CourseModule, locale: Locale): Locale {
  return module.locales.includes(locale) ? locale : "en";
}

export function findModule(course: Course, id: string): CourseModule {
  const module = course.modules.find((entry) => entry.id === id);
  if (!module) throw new Error(`Module ${id} does not exist`);
  return module;
}

export async function getLesson(item: CourseItem, locale: Locale): Promise<CollectionEntry<"lessons">> {
  const id = `${locale}/${item.moduleId}/${item.id}`;
  const lesson = await getEntry("lessons", id);
  if (!lesson) throw new Error(`Lesson ${id} does not exist`);
  return lesson;
}

export type ItemTitle = { text: string; lang: Locale };

/** Title of a lesson, graded lab, or quiz, with the language it is written in. */
export async function itemTitle(course: Course, item: CourseItem, locale: Locale): Promise<ItemTitle> {
  if (item.kind === "quiz") return { text: ui[locale].quiz, lang: locale };
  const lang = contentLocale(findModule(course, item.moduleId), locale);
  if (item.kind === "lesson") return { text: (await getLesson(item, lang)).data.title, lang };
  return { text: pick(course.labs.find((lab) => lab.id === item.id)!.title, lang), lang };
}

/** Links to every item in teaching order, for components that run in the browser. */
export async function courseLinks(course: Course, locale: Locale): Promise<ItemLink[]> {
  return Promise.all(
    courseItems(course.modules).map(async (item) => {
      const { text: title, lang } = await itemTitle(course, item, locale);
      return { kind: item.kind, moduleId: item.moduleId, id: item.id, href: localePath(locale, item.path), title, lang };
    }),
  );
}

/** Everything the exercise component needs, with text in one language. */
export async function exerciseData(lab: LabData & { id: string }, locale: Locale): Promise<ExerciseData> {
  const folder = join(contentRoot, "labs", lab.id);
  const read = async (file: string) => (await readFile(join(folder, file), "utf8")).trimEnd();
  const [starter, solution, checks] = await Promise.all(
    [`starter.${codeExtension(lab)}`, `solution.${codeExtension(lab)}`, "checks.py"].map(read),
  );
  const files = await readLabFiles(folder);
  return {
    id: lab.id,
    title: pick(lab.title, locale),
    starter: starter!,
    solution: solution!,
    checks: checks!,
    language: lab.language ?? "python",
    files,
    ...labDatabase(lab, files),
    packages: lab.packages ?? [],
    hints: lab.hints.map((hint) => pick(hint, locale)),
    messages: Object.fromEntries(Object.entries(lab.messages).map(([id, message]) => [id, pick(message, locale)])),
  };
}

/** Everything the quiz component needs, with text in one language. */
export async function quizData(quiz: QuizContent & { id: string }, locale: Locale): Promise<QuizData> {
  return {
    moduleId: quiz.id,
    questions: await Promise.all(
      quiz.questions.map(async (question) => {
        const lesson = await getEntry("lessons", `${locale}/${quiz.id}/${question.lesson}`);
        return {
          id: question.id,
          lesson: question.lesson,
          lessonTitle: lesson?.data.title ?? question.lesson,
          prompt: pick(question.prompt, locale),
          ...(question.code === undefined ? {} : { code: question.code }),
          options: question.options.map((option) => ({ id: option.id, text: pick(option.text, locale) })),
          answer: question.answer,
          explanation: pick(question.explanation, locale),
        };
      }),
    ),
  };
}
