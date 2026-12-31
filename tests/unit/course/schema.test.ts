import { expect, test } from "vitest";
import { labSchema, lessonSchema, moduleSchema, quizSchema } from "../../../src/course/schema";
import { sampleCourse, sampleLab, sampleQuestions } from "./sample";

const lesson = { title: "T", description: "D", goals: ["G"] };
const { id: _id, ...module } = sampleCourse().modules[0]!;
const { id: _labId, ...lab } = sampleLab("x", "practice");
const quiz = { questions: sampleQuestions(["one"]) };

test("valid content is accepted", () => {
  expect(moduleSchema.safeParse(module).success).toBe(true);
  expect(lessonSchema.safeParse(lesson).success).toBe(true);
  expect(labSchema.safeParse(lab).success).toBe(true);
  expect(quizSchema.safeParse(quiz).success).toBe(true);
  expect(labSchema.safeParse({ ...lab, language: "sql" }).success).toBe(true);
  expect(labSchema.safeParse({ ...lab, database: "shop.db", packages: ["pandas"] }).success).toBe(true);
});

test.each([
  ["module without English", moduleSchema, { ...module, locales: ["es"] }],
  ["module without lessons", moduleSchema, { ...module, lessons: [] }],
  ["module with a repeated lesson", moduleSchema, { ...module, lessons: [module.lessons[0], module.lessons[0]] }],
  ["module with a reserved lesson ID", moduleSchema, { ...module, lessons: [{ id: "quiz", minutes: 5 }] }],
  ["module with zero minutes", moduleSchema, { ...module, lessons: [{ id: "one", minutes: 0 }] }],
  ["lesson without goals", lessonSchema, { ...lesson, goals: [] }],
  ["lesson with an unknown field", lessonSchema, { ...lesson, minuts: 5 }],
  ["lab with an unknown kind", labSchema, { ...lab, kind: "exam" }],
  ["lab with an unknown package", labSchema, { ...lab, packages: ["scipy"] }],
  ["lab with an unknown language", labSchema, { ...lab, language: "r" }],
  ["SQL lab with packages", labSchema, { ...lab, language: "sql", packages: ["pandas"] }],
  ["SQL lab with a database file", labSchema, { ...lab, language: "sql", database: "shop.db" }],
  ["lab with a database in another folder", labSchema, { ...lab, database: "../shop.db" }],
  ["lab without messages", labSchema, { ...lab, messages: {} }],
  ["lab with empty English text", labSchema, { ...lab, title: { en: "", es: "x" } }],
  ["quiz with fewer than 8 questions", quizSchema, { questions: quiz.questions.slice(0, 7) }],
  ["quiz with an answer that is not an option", quizSchema, { questions: quiz.questions.map((q) => ({ ...q, answer: "z" })) }],
  ["quiz with repeated question IDs", quizSchema, { questions: quiz.questions.map((q) => ({ ...q, id: "same" })) }],
])("%s is rejected", (_name, schema, value) => {
  expect(schema.safeParse(value).success).toBe(false);
});
