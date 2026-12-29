import { expect, test, type Page } from "@playwright/test";

/** Playwright leaves out <noscript> when it reads text, so this checks what is shown on screen. */
async function expectScriptMessage(page: Page, message: string) {
  const paragraph = page.locator("noscript p");
  await expect(paragraph).toBeVisible();
  expect(await paragraph.evaluate((element) => (element as HTMLElement).innerText)).toContain(message);
}

test("a new visitor goes from the home page to the first lesson", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("main")).toContainText("never programmed");
  await expect(page.getByRole("main")).toContainText("nothing to install and no account");
  await page.getByRole("link", { name: "Start the first lesson" }).click();
  await expect(page).toHaveURL("/learn/first-steps/hello/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Say hello");
});

test("the outline lists every part in teaching order and each link works", async ({ page, request }) => {
  await page.goto("/course/");
  const links = page.locator('[data-module="first-steps"] ol a');
  await expect(links).toHaveText([
    "Say hello",
    "Work with numbers",
    "Keep values in a list",
    "Graded lab: Put it together",
    "Quiz",
  ]);
  for (const link of await page.locator("[data-module] ol a").all()) {
    const response = await request.get((await link.getAttribute("href"))!);
    expect(response.status()).toBe(200);
  }
});

test("a lesson shows its goals and duration before the text, and has an exercise", async ({ page }) => {
  await page.goto("/learn/first-steps/numbers/");
  const article = page.getByRole("article");
  const content = (await article.textContent())!;
  expect(content.indexOf("25 minutes")).toBeGreaterThan(-1);
  expect(content.indexOf("In this lesson you will")).toBeGreaterThan(content.indexOf("25 minutes"));
  expect(content.indexOf("A longer example")).toBeGreaterThan(content.indexOf("In this lesson you will"));
  await expect(page.locator("[data-exercise]")).toContainText("# Write your code here");
});

test("previous and next links follow teaching order", async ({ page }) => {
  await page.goto("/learn/first-steps/hello/");
  const nav = page.getByRole("navigation", { name: "Previous and next" });
  await expect(nav.getByRole("link")).toHaveCount(1);
  await nav.getByRole("link", { name: "Work with numbers" }).click();
  await expect(page).toHaveURL("/learn/first-steps/numbers/");
  await expect(nav.getByRole("link")).toHaveCount(2);
  await nav.getByRole("link", { name: "Say hello" }).click();
  await expect(page).toHaveURL("/learn/first-steps/hello/");

  await page.goto("/learn/english-only/quiz/");
  await expect(nav.getByRole("link")).toHaveCount(1);
  await expect(nav.getByRole("link")).toHaveAttribute("rel", "prev");
});

test("an unknown address shows a page that links to the outline", async ({ page }) => {
  const response = await page.goto("/nothing/here/");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page does not exist");
  await page.getByRole("link", { name: "Go to the course outline" }).click();
  await expect(page).toHaveURL("/course/");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("lessons can be read and navigated, and exercises say what they need", async ({ page }) => {
    await page.goto("/learn/first-steps/hello/");
    await expect(page.getByRole("heading", { name: "A longer example" })).toBeVisible();
    await expectScriptMessage(page, "Turn on JavaScript");
    await page.getByRole("link", { name: "Work with numbers" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Work with numbers");
  });

  for (const [path, message] of [
    ["/learn/first-steps/lab/", "Turn on JavaScript"],
    ["/learn/first-steps/quiz/", "Turn on JavaScript"],
    ["/es/learn/first-steps/quiz/", "Activa JavaScript"],
  ] as const) {
    test(`${path} says that it needs JavaScript`, async ({ page }) => {
      await page.goto(path);
      await expectScriptMessage(page, message);
    });
  }
});
