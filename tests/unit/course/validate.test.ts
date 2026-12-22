import { describe, expect, test } from "vitest";
import { validateCourse } from "../../../src/course/validate";
import { sampleCourse, sampleLab } from "./sample";

test("a complete course has no problems", () => {
  expect(validateCourse(sampleCourse())).toEqual([]);
});

test("a module published only in English needs no Spanish text", () => {
  const course = sampleCourse();
  const module = course.modules[0]!;
  module.locales = ["en"];
  module.title = { en: "Basics" };
  course.lessons = course.lessons.filter((lesson) => lesson.locale === "en");
  course.labs[0]!.title = { en: "Title" };
  expect(validateCourse(course)).toEqual([]);
});

describe("problems are reported", () => {
  type Change = (course: ReturnType<typeof sampleCourse>) => void;
  const cases: [string, Change, RegExp][] = [
    ["missing translation of a lesson", (c) => c.lessons.pop(), /basics.*two.*es/],
    ["missing module text", (c) => (c.modules[0]!.title = { en: "Basics" }), /module basics.*title.*es/],
    ["missing lab text", (c) => (c.labs[0]!.hints = [{ en: "Hint" }]), /lab one-practice.*hints\.0.*es/],
    ["missing graded lab text", (c) => (c.labs[2]!.messages = { prints: { en: "x" } }), /lab basics-lab.*messages\.prints.*es/],
    ["missing quiz text", (c) => (c.quizzes[0]!.questions[3]!.explanation = { en: "x" }), /quiz basics.*questions\.3\.explanation.*es/],
    ["lesson file that no module lists", (c) => (c.lessons[0]!.lessonId = "three"), /three.*not listed/],
    ["lesson without an exercise", (c) => c.lessons.forEach((l) => (l.body = "Text")), /one.*no exercise/],
    ["exercise that does not exist", (c) => c.lessons.forEach((l) => (l.body = '<Exercise id="nope" />')), /nope.*does not exist/],
    ["different exercises per language", (c) => (c.lessons[2]!.body = '<Exercise id="two-practice" />'), /one.*same exercises/],
    ["graded lab used inside a lesson", (c) => c.lessons.forEach((l) => (l.body = '<Exercise id="basics-lab" />')), /basics-lab.*practice/],
    ["missing graded lab", (c) => (c.modules[0]!.gradedLab.id = "nope"), /graded lab nope/],
    ["practice lab used as graded", (c) => (c.modules[0]!.gradedLab.id = "one-practice"), /one-practice.*graded/],
    ["missing quiz", (c) => (c.quizzes = []), /basics.*no quiz/],
    ["lesson the quiz does not cover", (c) => c.quizzes[0]!.questions.forEach((q) => (q.lesson = "one")), /quiz basics.*two/],
    ["quiz question about an unknown lesson", (c) => (c.quizzes[0]!.questions[0]!.lesson = "zzz"), /q1.*zzz/],
    ["repeated module order", (c) => c.modules.push({ ...c.modules[0]!, id: "other" }), /order 1/],
    ["lab that nothing uses", (c) => c.labs.push(sampleLab("orphan", "practice")), /orphan.*not used/],
  ];

  test.each(cases)("%s", (_name, change, expected) => {
    const course = sampleCourse();
    change(course);
    expect(validateCourse(course).join("\n")).toMatch(expected);
  });
});
