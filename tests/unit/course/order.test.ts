import { expect, test } from "vitest";
import { courseItems, neighbors } from "../../../src/course/order";
import { sampleCourse } from "./sample";

const first = sampleCourse().modules[0]!;
// Deliberately out of order, to prove items follow `order` and not file order.
const items = courseItems([{ ...first, id: "later", order: 2 }, first]);

test("items follow teaching order: lessons, graded lab, quiz, next module", () => {
  expect(items.map((item) => item.path)).toEqual([
    "/learn/basics/one/",
    "/learn/basics/two/",
    "/learn/basics/lab/",
    "/learn/basics/quiz/",
    "/learn/later/one/",
    "/learn/later/two/",
    "/learn/later/lab/",
    "/learn/later/quiz/",
  ]);
  expect(items.map((item) => item.minutes)).toEqual([10, 10, 20, 5, 10, 10, 20, 5]);
});

test("the first item has no previous item", () => {
  const { previous, next } = neighbors(items, "/learn/basics/one/");
  expect(previous).toBeUndefined();
  expect(next?.path).toBe("/learn/basics/two/");
});

test("a middle item links across modules", () => {
  expect(neighbors(items, "/learn/basics/quiz/").next?.path).toBe("/learn/later/one/");
  expect(neighbors(items, "/learn/later/one/").previous?.path).toBe("/learn/basics/quiz/");
});

test("the last item has no next item", () => {
  const { previous, next } = neighbors(items, "/learn/later/quiz/");
  expect(previous?.path).toBe("/learn/later/lab/");
  expect(next).toBeUndefined();
});

test("an unknown path is an error", () => {
  expect(() => neighbors(items, "/learn/nope/")).toThrow(/nope/);
});
