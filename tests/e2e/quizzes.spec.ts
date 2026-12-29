import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const quiz = "/learn/first-steps/quiz/";
const storageKey = "course-progress";
const when = "2026-12-29T10:00:00.000Z";
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const progressText = (page: Page, current: number, total = 8) => page.getByText(`Question ${current} of ${total}`);
const savedQuizzes = (page: Page) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? "{}").quizzes, storageKey);

async function answer(page: Page, right: boolean) {
  await page.getByRole("radio", { name: right ? "Right" : "Wrong", exact: true }).check();
  await button(page, "Submit answer").click();
}

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
    .analyze();
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
}

test("a student passes the quiz and the outline shows it", async ({ page }) => {
  await page.goto(quiz);
  await expect(page.getByText("not ready yet")).toHaveCount(0);
  for (let current = 1; current <= 8; current++) {
    await expect(progressText(page, current)).toBeVisible();
    await answer(page, true);
    await expect(page.getByText("Correct.")).toBeVisible();
    await expect(page.getByText("Because.")).toBeVisible();
    await button(page, current === 8 ? "See results" : "Next question").click();
  }
  await expect(page.getByText("You answered 8 of 8 questions correctly.")).toBeVisible();
  await expect(page.getByText("You passed the quiz.")).toBeVisible();
  expect(await savedQuizzes(page)).toEqual({
    "first-steps": { bestScore: 100, passedAt: expect.any(String) },
  });

  await page.reload();
  await expect(progressText(page, 1)).toBeVisible();
  expect(await savedQuizzes(page)).toEqual({
    "first-steps": { bestScore: 100, passedAt: expect.any(String) },
  });

  await page.goto("/course/");
  await expect(page.locator('[data-module="first-steps"] li', { hasText: "Quiz" })).toContainText("Completed");
});

test("a failing student sees what to review and can try again", async ({ page }) => {
  await page.goto(quiz);
  for (let current = 1; current <= 8; current++) {
    const right = current > 3;
    await answer(page, right);
    if (current === 1) {
      await expect(page.getByText("Not quite.")).toBeVisible();
      await expect(page.getByText("Correct answer")).toBeVisible();
      await expect(page.getByText("Your answer (incorrect)")).toBeVisible();
      await expect(page.getByRole("radio", { name: /Right/ })).toBeDisabled();
      await expect(page.getByText("Because.")).toBeVisible();
    }
    await button(page, current === 8 ? "See results" : "Next question").click();
  }
  await expect(page.getByText("You answered 5 of 8 questions correctly.")).toBeVisible();
  await expect(page.getByText("You did not pass. You need 70 percent to pass.")).toBeVisible();
  for (const [name, href] of [
    ["Say hello", "/learn/first-steps/hello/"],
    ["Work with numbers", "/learn/first-steps/numbers/"],
    ["Keep values in a list", "/learn/first-steps/lists/"],
  ]) {
    await expect(page.getByRole("link", { name })).toHaveAttribute("href", href);
  }
  expect(await savedQuizzes(page)).toEqual({ "first-steps": { bestScore: 62.5 } });
  await expectAccessible(page);

  await button(page, "Try again").click();
  await expect(progressText(page, 1)).toBeVisible();
  await expect(page.getByText("You answered")).toHaveCount(0);
});

test("submitting without a selection asks for one and keeps the question open", async ({ page }) => {
  await page.goto(quiz);
  await button(page, "Submit answer").click();
  await expect(page.getByText("Choose an answer first.")).toBeVisible();
  await expect(progressText(page, 1)).toBeVisible();
  await expect(page.getByText("Not quite.")).toHaveCount(0);
  await expect(page.getByRole("radio", { name: "Right" })).toBeEnabled();
  await expectAccessible(page);
});

test("leaving midway discards the attempt and keeps an earlier best score", async ({ page }) => {
  await page.goto("/nothing/here/");
  await page.evaluate(
    ([key, progress]) => localStorage.setItem(key!, progress!),
    [
      storageKey,
      JSON.stringify({
        version: 1,
        lessons: {},
        labs: {},
        quizzes: { "first-steps": { bestScore: 90, passedAt: when } },
      }),
    ],
  );
  await page.goto(quiz);
  await answer(page, true);
  await expect(page.getByText("Correct.")).toBeVisible();
  await page.goto("/course/");
  await page.goto(quiz);
  await expect(progressText(page, 1)).toBeVisible();
  await expect(page.getByText("Correct.")).toHaveCount(0);
  expect(await savedQuizzes(page)).toEqual({
    "first-steps": { bestScore: 90, passedAt: when },
  });
});

test("keyboard focus follows the student to the next question, the results, and a new attempt", async ({ page }) => {
  await page.goto(quiz);
  const question = page.getByRole("group");
  await expect(progressText(page, 1)).toBeVisible();
  await expect(question).not.toBeFocused();
  for (let current = 1; current <= 8; current++) {
    await answer(page, true);
    await button(page, current === 8 ? "See results" : "Next question").press("Enter");
    if (current < 8) {
      await expect(progressText(page, current + 1)).toBeVisible();
      await expect(question).toBeFocused();
    }
  }
  await expect(
    page.getByRole("group", { name: "You answered 8 of 8 questions correctly. You passed the quiz." }),
  ).toBeFocused();
  await expectAccessible(page);

  await button(page, "Try again").press("Enter");
  await expect(progressText(page, 1)).toBeVisible();
  await expect(question).toBeFocused();
  await expectAccessible(page);
});

test("a double click on Submit answer does not skip the feedback", async ({ page }) => {
  await page.goto(quiz);
  await page.getByRole("radio", { name: "Right", exact: true }).check();
  // The feedback usually moves the button away from the pointer. These events cover the case where it stays in place.
  await button(page, "Submit answer").dispatchEvent("click", { detail: 1 });
  await button(page, "Next question").dispatchEvent("click", { detail: 2 });
  await expect(progressText(page, 1)).toBeVisible();
  await expect(page.getByText("Because.")).toBeVisible();
  await button(page, "Next question").click();
  await expect(progressText(page, 2)).toBeVisible();
});

test("holding Enter on Submit answer does not skip the feedback", async ({ page }) => {
  await page.goto(quiz);
  await page.getByRole("radio", { name: "Right", exact: true }).check();
  await button(page, "Submit answer").focus();
  await page.keyboard.down("Enter");
  await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  await expect(progressText(page, 1)).toBeVisible();
  await expect(page.getByText("Because.")).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(progressText(page, 2)).toBeVisible();
});
