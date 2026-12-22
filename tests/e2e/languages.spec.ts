import { expect, test } from "@playwright/test";

const paths = ["/", "/course/", "/learn/first-steps/lists/", "/learn/first-steps/lab/", "/learn/first-steps/quiz/"];

for (const path of paths) {
  test(`the language switch keeps the page at ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await page.getByRole("link", { name: "Español" }).click();
    await expect(page).toHaveURL(`/es${path}`);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await page.getByRole("link", { name: "English", exact: true }).click();
    await expect(page).toHaveURL(path);
  });
}

test("pages reference both languages with full addresses", async ({ page }) => {
  await page.goto("/es/learn/first-steps/lists/");
  const href = (selector: string) => page.locator(`head ${selector}`).getAttribute("href");
  expect(await href('link[rel="canonical"]')).toBe("https://example.test/es/learn/first-steps/lists/");
  expect(await href('link[hreflang="en"]')).toBe("https://example.test/learn/first-steps/lists/");
  expect(await href('link[hreflang="es"]')).toBe("https://example.test/es/learn/first-steps/lists/");
  expect(await href('link[hreflang="x-default"]')).toBe("https://example.test/learn/first-steps/lists/");
});

test.describe("with a browser set to Spanish", () => {
  test.use({ locale: "es-AR" });

  test("the site root stays in English and offers Spanish", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("link", { name: "Español" })).toBeVisible();
  });
});

test("a Spanish lesson is fully in Spanish", async ({ page }) => {
  await page.goto("/es/learn/first-steps/lists/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Guarda valores en una lista");
  await expect(page.getByRole("article")).toContainText("15 minutos");
  await expect(page.locator("[data-exercise]")).toContainText("Práctica: Keep values in a list (es)");
  await expect(page.locator("[data-exercise]")).toContainText("Muestra la palabra Hello.");
  await expect(page.getByText("todavía no está disponible en español")).toHaveCount(0);
});

test("an untranslated module shows English content with a Spanish notice", async ({ page }) => {
  await page.goto("/es/learn/english-only/alone/");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByText("todavía no está disponible en español")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveAttribute("lang", "en");
  await expect(page.locator('[lang="en"]', { hasText: "This text exists only in English." }).last()).toBeVisible();
  await expect(page.getByRole("link", { name: "Contenido del curso" })).toBeVisible();

  await page.goto("/learn/english-only/alone/");
  await expect(page.getByText("not available in Spanish")).toHaveCount(0);
});
