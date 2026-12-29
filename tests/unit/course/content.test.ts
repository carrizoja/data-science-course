import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { labSchema, lessonSchema, moduleSchema, quizSchema } from "../../../src/course/schema";
import { validateCourse, type CourseData } from "../../../src/course/validate";
import type { Locale } from "../../../src/i18n/locale";

const root = "src/content";
const readJson = (path: string) => JSON.parse(readFileSync(path, "utf8"));

/**
 * Reads only the front matter that lessons use: one-line `title` and `description`, and `goals` as a list
 * indented by two spaces. It is not a YAML parser. The build reads the same files with a real one.
 */
function parseLesson(text: string): { data: unknown; body: string } {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error("Lesson has no front matter");
  const [, front, body] = match;
  const data: { title?: string; description?: string; goals: string[] } = { goals: [] };
  let inGoals = false;
  for (const line of front!.split(/\r?\n/)) {
    if (inGoals && line.startsWith("  - ")) {
      data.goals.push(line.slice(4).trim());
      continue;
    }
    inGoals = false;
    if (line === "goals:") {
      inGoals = true;
      continue;
    }
    const colon = line.indexOf(":");
    if (colon <= 0) continue;
    const key = line.slice(0, colon).trim();
    let value = line.slice(colon + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (key === "title") data.title = value;
    if (key === "description") data.description = value;
  }
  lessonSchema.parse(data);
  return { data, body: body! };
}

function readLessons(): CourseData["lessons"] {
  const lessonsRoot = join(root, "lessons");
  return readdirSync(lessonsRoot).flatMap((locale) =>
    readdirSync(join(lessonsRoot, locale)).flatMap((moduleId) =>
      readdirSync(join(lessonsRoot, locale, moduleId))
        .filter((file) => file.endsWith(".mdx"))
        .map((file) => {
          const text = readFileSync(join(lessonsRoot, locale, moduleId, file), "utf8");
          const { body } = parseLesson(text);
          return { locale: locale as Locale, moduleId, lessonId: file.slice(0, -".mdx".length), body };
        }),
    ),
  );
}

function loadCourse(): CourseData {
  const modules = readdirSync(join(root, "modules"))
    .filter((file) => file.endsWith(".json"))
    .map((file) => ({ id: file.slice(0, -".json".length), ...moduleSchema.parse(readJson(join(root, "modules", file))) }));
  const quizzes = readdirSync(join(root, "quizzes"))
    .filter((file) => file.endsWith(".json"))
    .map((file) => ({ id: file.slice(0, -".json".length), ...quizSchema.parse(readJson(join(root, "quizzes", file))) }));
  const labs = readdirSync(join(root, "labs")).map((id) => ({
    id,
    ...labSchema.parse(readJson(join(root, "labs", id, "lab.json"))),
  }));
  return { modules, lessons: readLessons(), labs, quizzes };
}

test("the real course passes the content rules", () => {
  expect(validateCourse(loadCourse())).toEqual([]);
});

test("every lesson is covered by its module quiz", () => {
  const course = loadCourse();
  expect(course.modules.length).toBeGreaterThan(0);
  for (const module of course.modules) {
    const quiz = course.quizzes.find((entry) => entry.id === module.id);
    expect(quiz, `quiz for ${module.id}`).toBeDefined();
    for (const lesson of module.lessons) {
      expect(
        quiz!.questions.some((question) => question.lesson === lesson.id),
        `${module.id}/${lesson.id} needs a quiz question`,
      ).toBe(true);
    }
  }
});

test("correct quiz answers are spread over the option positions", () => {
  for (const quiz of loadCourse().quizzes) {
    const counts = new Map<number, number>();
    for (const { options, answer } of quiz.questions) {
      const position = options.findIndex((option) => option.id === answer);
      counts.set(position, (counts.get(position) ?? 0) + 1);
    }
    const most = Math.max(...counts.values());
    expect(most / quiz.questions.length, `${quiz.id}: share of answers in the same position`).toBeLessThanOrEqual(0.4);
  }
});
