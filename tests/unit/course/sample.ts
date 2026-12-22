import type { CourseData } from "../../../src/course/validate";

const text = (value: string) => ({ en: value, es: `${value} (es)` });

/** A small valid course. Each call returns a new copy that tests can change. */
export function sampleCourse(): CourseData {
  const lessons = ["one", "two"];
  return {
    modules: [
      {
        id: "basics",
        order: 1,
        locales: ["en", "es"],
        title: text("Basics"),
        summary: text("Summary"),
        lessons: lessons.map((id) => ({ id, minutes: 10 })),
        gradedLab: { id: "basics-lab", minutes: 20 },
        quiz: { minutes: 5 },
      },
    ],
    lessons: (["en", "es"] as const).flatMap((locale) =>
      lessons.map((id) => ({
        locale,
        moduleId: "basics",
        lessonId: id,
        body: `Text\n\n<Exercise id="${id}-practice" />\n`,
      })),
    ),
    labs: [
      ...lessons.map((id) => sampleLab(`${id}-practice`, "practice")),
      sampleLab("basics-lab", "graded"),
    ],
    quizzes: [{ id: "basics", questions: sampleQuestions(lessons) }],
  };
}

export function sampleLab(id: string, kind: "practice" | "graded") {
  return {
    id,
    kind,
    title: text("Title"),
    instructions: text("Do this"),
    hints: [text("Hint")],
    messages: { prints: text("Print it") },
  };
}

export function sampleQuestions(lessons: string[]) {
  return Array.from({ length: 8 }, (_, index) => ({
    id: `q${index + 1}`,
    lesson: lessons[index % lessons.length]!,
    prompt: text("Question"),
    options: [
      { id: "a", text: text("A") },
      { id: "b", text: text("B") },
    ],
    answer: "a",
    explanation: text("Because"),
  }));
}
