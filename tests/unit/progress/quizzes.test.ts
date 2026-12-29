import { expect, test } from "vitest";
import { passesQuiz, recordQuiz, scoreQuiz } from "../../../src/progress/quizzes";
import { emptyProgress } from "../../../src/progress/schema";

const [first, later] = ["2026-12-29T10:00:00.000Z", "2026-12-30T10:00:00.000Z"];

test("the score is the percentage of correct answers, not rounded", () => {
  expect(scoreQuiz(8, 8)).toBe(100);
  expect(scoreQuiz(0, 8)).toBe(0);
  expect(scoreQuiz(2, 3)).toBeCloseTo(66.6667);
});

test("70 percent passes and anything below fails", () => {
  expect(passesQuiz(70)).toBe(true);
  expect(passesQuiz(scoreQuiz(7, 10))).toBe(true);
  expect(passesQuiz(scoreQuiz(6, 9))).toBe(false);
  expect(passesQuiz(69.9)).toBe(false);
});

test("a failing attempt is saved without a pass", () => {
  expect(recordQuiz(emptyProgress(), "basics", 60, first).quizzes).toEqual({ basics: { bestScore: 60 } });
});

test("a passing attempt saves the score and the date", () => {
  expect(recordQuiz(emptyProgress(), "basics", 80, first).quizzes).toEqual({
    basics: { bestScore: 80, passedAt: first },
  });
});

test("exactly 70 percent passes and records the pass date", () => {
  expect(recordQuiz(emptyProgress(), "basics", scoreQuiz(7, 10), first).quizzes).toEqual({
    basics: { bestScore: 70, passedAt: first },
  });
});

test("a lower later attempt changes neither the best score nor the pass date", () => {
  const passed = recordQuiz(emptyProgress(), "basics", 90, first);
  expect(recordQuiz(passed, "basics", 60, later)).toEqual(passed);
});

test("a better later attempt improves the score and keeps the first pass date", () => {
  const passed = recordQuiz(emptyProgress(), "basics", 70, first);
  expect(recordQuiz(passed, "basics", 100, later).quizzes).toEqual({
    basics: { bestScore: 100, passedAt: first },
  });
});

test("passing later records the date of the passing attempt", () => {
  const failed = recordQuiz(emptyProgress(), "basics", 60, first);
  expect(recordQuiz(failed, "basics", 70, later).quizzes).toEqual({
    basics: { bestScore: 70, passedAt: later },
  });
});
