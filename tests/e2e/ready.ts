import { expect, type Page } from "@playwright/test";

/** Waits until the interactive parts of a page have loaded, so that checks include the code editors and the quiz. */
export async function waitUntilInteractive(page: Page, path: string) {
  // Astro removes the `ssr` attribute when a component becomes interactive.
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  if (path.endsWith("/quiz/")) await expect(page.getByRole("radio").first()).toBeVisible();
  else if (path.includes("/learn/")) {
    const editors = page.getByRole("textbox", { name: /^(Code editor|Editor de código)/ });
    await expect(editors).toHaveCount(await page.locator("[data-exercise]").count() || 1);
    await expect(editors.first()).toBeVisible();
  }
}
