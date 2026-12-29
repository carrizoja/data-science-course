import { describe, expect, test } from "vitest";
import { courseItems, moduleItems } from "../../../src/course/order";
import { hasProgress, isCompleted, lessonKey, unfinishedItems } from "../../../src/progress/completion";
import { emptyProgress, type Progress } from "../../../src/progress/schema";
import { sampleCourse } from "../course/sample";

const when = "2026-12-29T10:00:00.000Z";
const module = sampleCourse().modules[0]!;
const items = moduleItems(module);
const finished = (): Progress => ({
  version: 1,
  lessons: { "basics/one": when, "basics/two": when },
  labs: { "basics-lab": { attempted: true, passedAt: when } },
  quizzes: { basics: { bestScore: 70, passedAt: when } },
});
const unfinishedPaths = (progress: Progress, of = items) => unfinishedItems(of, progress).map((item) => item.path);

test("a lesson key names its module, because lesson IDs repeat between modules", () => {
  expect(lessonKey("basics", "one")).toBe("basics/one");
  const other = moduleItems({ ...module, id: "later" })[0]!;
  expect(isCompleted(items[0]!, finished())).toBe(true);
  expect(isCompleted(other, finished())).toBe(false);
});

describe("module completion", () => {
  test("a module with everything required done has nothing unfinished", () => {
    expect(unfinishedPaths(finished())).toEqual([]);
  });

  test("a graded lab that was not tried remains", () => {
    expect(unfinishedPaths({ ...finished(), labs: {} })).toEqual(["/learn/basics/lab/"]);
  });

  test("a graded lab that was tried but not passed remains", () => {
    const labs = { "basics-lab": { attempted: true, code: "x = 1" } };
    expect(unfinishedPaths({ ...finished(), labs })).toEqual(["/learn/basics/lab/"]);
  });

  test("a quiz that was not passed remains", () => {
    const quizzes = { basics: { bestScore: 60 } };
    expect(unfinishedPaths({ ...finished(), quizzes })).toEqual(["/learn/basics/quiz/"]);
  });

  test("a lesson that was not completed remains", () => {
    expect(unfinishedPaths({ ...finished(), lessons: { "basics/one": when } })).toEqual(["/learn/basics/two/"]);
  });

  test("practice exercises are not required", () => {
    const labs = { ...finished().labs, "one-practice": { attempted: true } };
    expect(unfinishedPaths({ ...finished(), labs })).toEqual([]);
  });
});

describe("first unfinished item", () => {
  const course = courseItems([module, { ...module, id: "later", order: 2 }]);

  test("it is the first gap in teaching order, even when later items are done", () => {
    expect(unfinishedPaths({ ...finished(), lessons: { "basics/two": when } }, course)[0]).toBe("/learn/basics/one/");
  });

  test("it moves to the next module when one is finished", () => {
    expect(unfinishedPaths(finished(), course)[0]).toBe("/learn/later/one/");
  });
});

test("any saved work counts as progress", () => {
  expect(hasProgress(emptyProgress())).toBe(false);
  expect(hasProgress({ ...emptyProgress(), lessons: { "basics/one": when } })).toBe(true);
  expect(hasProgress({ ...emptyProgress(), labs: { "one-practice": { attempted: false, code: "x" } } })).toBe(true);
  expect(hasProgress({ ...emptyProgress(), quizzes: { basics: { bestScore: 10 } } })).toBe(true);
});
