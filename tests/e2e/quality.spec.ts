import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { waitUntilInteractive } from "./ready";

const pages = [
  "/",
  "/course/",
  "/learn/first-steps/hello/",
  "/learn/first-steps/numbers/",
  "/learn/first-steps/lab/",
  "/learn/first-steps/quiz/",
  "/es/",
  "/es/course/",
  "/es/learn/first-steps/hello/",
  "/es/learn/english-only/alone/",
  "/nothing/here/",
];

for (const path of pages) {
  test(`${path} is accessible, fits a small screen, and has no errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto(path);
    await waitUntilInteractive(page, path);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
      .analyze();
    expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);

    await page.setViewportSize({ width: 320, height: 640 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
    expect(errors).toEqual([]);
  });
}

test("long code scrolls inside its own area on a small screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/learn/first-steps/hello/");
  const scrolls = await page.locator("pre").first().evaluate((code) => code.scrollWidth > code.clientWidth);
  expect(scrolls).toBe(true);
});

test("the skip link moves keyboard users to the content", async ({ page, browserName }) => {
  await page.goto("/learn/first-steps/hello/");
  // Safari only moves focus to links with Alt+Tab unless a setting is changed.
  await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
  const skipLink = page.getByRole("link", { name: "Skip to content" });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#content$/);
});
