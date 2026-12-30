import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { waitUntilInteractive } from "../e2e/ready";

const modules = ["python-basics", "python-for-data"].map((id) => {
  const { lessons } = JSON.parse(readFileSync(`src/content/modules/${id}.json`, "utf8")) as { lessons: { id: string }[] };
  return { id, parts: [...lessons.map((lesson) => lesson.id), "lab", "quiz"] };
});

const pages = (["", "/es"] as const).flatMap((prefix) => [
  `${prefix}/`,
  `${prefix}/course/`,
  ...modules.flatMap(({ id, parts }) => parts.map((part) => `${prefix}/learn/${id}/${part}/`)),
]);
pages.push("/nothing/here/", "/es/nothing/here/");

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
