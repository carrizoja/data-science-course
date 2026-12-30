import { expect, test } from "@playwright/test";
import { waitUntilInteractive } from "../e2e/ready";

const when = "2026-12-29T10:00:00.000Z";
const done = { attempted: true, passedAt: when };

/** Progress of a student who finished Module 1 before Module 2 existed, plus items the course no longer has. */
const earlier = {
  version: 1,
  lessons: {
    "python-basics/first-program": when,
    "python-basics/variables-and-types": when,
    "python-basics/making-decisions": when,
    "python-basics/lists": when,
    "python-basics/loops": when,
    "python-basics/removed-lesson": when,
    "removed-module/removed-lesson": when,
  },
  labs: { "python-basics-lab": done, "removed-lab": { ...done, code: "x = 1" } },
  quizzes: { "python-basics": { bestScore: 100, passedAt: when }, "removed-module": { bestScore: 90, passedAt: when } },
};

test("progress saved before Module 2 still counts, and removed items cause no errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/nothing/here/");
  await page.evaluate((text) => localStorage.setItem("course-progress", text), JSON.stringify(earlier));
  await page.goto("/course/");

  await expect(page.locator('[data-module="python-basics"]')).toContainText("Module completed");
  const second = page.locator('[data-module="python-for-data"]');
  await expect(second).not.toContainText("Module completed");

  await page.getByRole("link", { name: "Continue: Functions" }).click();
  await expect(page).toHaveURL("/learn/python-for-data/functions/");
  await waitUntilInteractive(page, "/learn/");
  await page.getByRole("button", { name: "Mark as completed", exact: true }).click();
  await expect(page.getByText("You completed this lesson.")).toBeVisible();

  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("course-progress")!));
  expect(saved.lessons).toMatchObject(earlier.lessons);
  expect(saved.lessons).toHaveProperty(["python-for-data/functions"]);
  expect(saved.labs).toEqual(earlier.labs);
  expect(saved.quizzes).toEqual(earlier.quizzes);
  expect(errors).toEqual([]);
});
