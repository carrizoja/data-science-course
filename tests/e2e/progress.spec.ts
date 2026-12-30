import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

const storageKey = "course-progress";
const when = "2026-12-29T10:00:00.000Z";
const saved = (page: Page) => page.evaluate((key) => localStorage.getItem(key), storageKey);
const outlineItem = (page: Page, name: string) => page.locator("[data-module] li", { hasText: name });

const lessons = { "first-steps/hello": when, "first-steps/numbers": when, "first-steps/lists": when };
const code = 'print("mañana")\n';
const progress = (changes: object = {}) => ({ version: 1, lessons: {}, labs: {}, quizzes: {}, ...changes });

/** Opens a page with progress saved by an earlier visit. */
async function openWith(page: Page, path: string, value: string | object) {
  await page.goto("/nothing/here/");
  await page.evaluate(([key, text]) => localStorage.setItem(key!, text!), [
    storageKey,
    typeof value === "string" ? value : JSON.stringify(value),
  ]);
  await page.goto(path);
}

/** Playwright can fill in a disabled file input, so this waits until the page is ready to react to it. */
async function importFile(page: Page, file: Parameters<Locator["setInputFiles"]>[0]) {
  const input = page.getByLabel("Import progress");
  await expect(input).toBeEnabled();
  await input.setInputFiles(file);
}

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
    .analyze();
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
}

test.describe("completing lessons", () => {
  test("a completed lesson stays completed after a reload and in the other language", async ({ page }) => {
    await page.goto("/learn/first-steps/hello/");
    await page.getByRole("button", { name: "Mark as completed" }).click();
    await expect(page.getByText("You completed this lesson.")).toBeVisible();
    await page.reload();
    await expect(page.getByText("You completed this lesson.")).toBeVisible();

    await page.goto("/course/");
    await expect(outlineItem(page, "Say hello")).toContainText("Completed");
    await expect(outlineItem(page, "Work with numbers")).not.toContainText("Completed");
    await expect(page.locator('[data-module="first-steps"]')).toContainText("1 of 5 parts completed");

    await page.getByRole("link", { name: "Español" }).click();
    await expect(page.locator('[data-module="first-steps"] li').first()).toContainText("Completado");
  });

  test("completion can be undone from the keyboard", async ({ page }) => {
    await page.goto("/learn/first-steps/hello/");
    await page.getByRole("button", { name: "Mark as completed" }).focus();
    await page.keyboard.press("Enter");
    const undo = page.getByRole("button", { name: "Mark as not completed" });
    await expect(undo).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Mark as completed" })).toBeFocused();
    await expect(page.getByText("You completed this lesson.")).toHaveCount(0);
    await page.goto("/course/");
    await expect(page.getByRole("link", { name: "Start the first lesson" })).toBeVisible();
    await expect(outlineItem(page, "Say hello")).not.toContainText("Completed");
  });

  test("the outline names what remains, and then shows the module as completed", async ({ page }) => {
    const quizzes = { "first-steps": { bestScore: 80, passedAt: when } };
    const module = page.locator('[data-module="first-steps"]');
    await openWith(page, "/course/", progress({ lessons, quizzes }));
    await expect(module).toContainText("4 of 5 parts completed. Still to do: Graded lab");
    await expect(module).not.toContainText("Module completed");

    const labs = { "first-steps-lab": { attempted: true, passedAt: when } };
    await openWith(page, "/course/", progress({ lessons, quizzes, labs }));
    await expect(module).toContainText("Module completed");
    await expectAccessible(page);
  });
});

test.describe("continuing", () => {
  for (const [path, name, target] of [
    ["/", "Continue: Keep values in a list", "/learn/first-steps/lists/"],
    ["/course/", "Continue: Keep values in a list", "/learn/first-steps/lists/"],
    ["/es/", "Continuar: Guarda valores en una lista", "/es/learn/first-steps/lists/"],
  ] as const) {
    test(`${path} links to the first unfinished part`, async ({ page }) => {
      const { "first-steps/lists": _, ...firstTwo } = lessons;
      await openWith(page, path, progress({ lessons: firstTwo }));
      await page.getByRole("link", { name }).click();
      await expect(page).toHaveURL(target);
    });
  }

  test("a student who finished everything is told so", async ({ page }) => {
    const done = { attempted: true, passedAt: when };
    const passed = { bestScore: 100, passedAt: when };
    await openWith(page, "/course/", {
      version: 1,
      lessons: { ...lessons, "english-only/alone": when },
      labs: { "first-steps-lab": done, "english-only-lab": done },
      quizzes: { "first-steps": passed, "english-only": passed },
    });
    await expect(page.getByText("You have completed everything published so far.")).toBeVisible();
    await expect(page.getByRole("link", { name: /^(Continue|Start)/ })).toHaveCount(0);
  });
});

test.describe("moving and erasing progress", () => {
  const full = progress({ lessons, labs: { "hello-practice": { attempted: true, code } } });
  const file = (text: string) => ({ name: "progress.json", mimeType: "application/json", buffer: Buffer.from(text) });

  test("an exported file restores progress and code on another device", async ({ page, browser, baseURL }) => {
    await openWith(page, "/course/", full);
    const downloading = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export progress" }).click();
    const download = await downloading;
    expect(download.suggestedFilename()).toMatch(/^course-progress-\d{4}-\d{2}-\d{2}\.json$/);
    const text = await readFile(await download.path(), "utf8");
    expect(JSON.parse(text)).toEqual(full);

    const other = await (await browser.newContext({ baseURL: baseURL! })).newPage();
    await openWith(other, "/course/", progress({ lessons: { "english-only/alone": when } }));
    await importFile(other, file(text));
    const dialog = other.getByRole("dialog", { name: "Replace your progress?" });
    await expect(dialog).toBeVisible();
    await expectAccessible(other);
    expect(JSON.parse((await saved(other))!).lessons).toEqual({ "english-only/alone": when });
    await dialog.getByRole("button", { name: "Replace" }).click();
    await expect(other.getByText("Your progress was imported.")).toBeVisible();
    await expect(outlineItem(other, "Say hello")).toContainText("Completed");
    expect(JSON.parse((await saved(other))!)).toEqual(full);
    await other.context().close();
  });

  test("cancelling an import changes nothing, and the same file can be chosen again", async ({ page }) => {
    await openWith(page, "/course/", full);
    const before = await saved(page);
    for (const cancel of [
      () => page.getByRole("button", { name: "Cancel" }).click(),
      () => page.keyboard.press("Escape"),
    ]) {
      await importFile(page, file(JSON.stringify(progress())));
      await expect(page.getByRole("dialog")).toBeVisible();
      await cancel();
      await expect(page.getByRole("dialog")).toHaveCount(0);
      expect(await saved(page)).toBe(before);
    }
  });

  for (const [name, text, message] of [
    ["not an export", "hello", "This file is not a valid progress export."],
    ["from a newer version", '{"version":2}', "This file comes from a different version of the course."],
  ] as const) {
    test(`a file that is ${name} is rejected with an explanation`, async ({ page }) => {
      await openWith(page, "/course/", full);
      const before = await saved(page);
      await importFile(page, file(text));
      await expect(page.getByRole("alert")).toContainText(message);
      await expect(page.getByRole("dialog")).toHaveCount(0);
      expect(await saved(page)).toBe(before);
    });
  }

  test("erasing asks first, and then every item appears as not started", async ({ page }) => {
    await openWith(page, "/course/", full);
    const erase = page.getByRole("button", { name: "Erase progress" });
    await erase.click();
    const dialog = page.getByRole("dialog", { name: "Erase your progress?" });
    await dialog.getByRole("button", { name: "Cancel" }).click();
    await expect(erase).toBeFocused();
    await expect(outlineItem(page, "Say hello")).toContainText("Completed");

    await erase.click();
    await dialog.getByRole("button", { name: "Erase" }).click();
    await expect(page.getByText("Your progress was erased.")).toBeVisible();
    await expect(outlineItem(page, "Say hello")).not.toContainText("Completed");
    expect(await saved(page)).toBeNull();
  });
});

test.describe("when saving does not work", () => {
  test("a failed erase or import is not reported as a success", async ({ page }) => {
    await openWith(page, "/course/", progress({ lessons }));
    await page.evaluate(() => {
      Storage.prototype.setItem = Storage.prototype.removeItem = () => {
        throw new DOMException("Failed", "QuotaExceededError");
      };
    });
    await page.getByRole("button", { name: "Erase progress" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Erase" }).click();
    await expect(page.getByRole("alert")).toContainText("could not be erased from this device");
    await expect(page.getByText("Your progress was erased.")).toHaveCount(0);

    await importFile(page, {
      name: "progress.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(progress({ lessons }))),
    });
    await page.getByRole("dialog").getByRole("button", { name: "Replace" }).click();
    await expect(page.getByRole("alert")).toContainText("could not be saved on this device");
    await expect(page.getByText("Your progress was imported.")).toHaveCount(0);
  });

  test("progress from another version is explained and left alone", async ({ page }) => {
    await openWith(page, "/course/", '{"version":2}');
    await expect(page.getByText("Your saved progress belongs to another version of the course.")).toBeVisible();
    await expect(page.getByText("Your progress will not be saved.")).toHaveCount(0);
    expect(await saved(page)).toBe('{"version":2}');
  });

  test("blocked storage shows a notice and lessons still work", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("Blocked", "SecurityError");
        },
      });
    });
    await page.goto("/learn/first-steps/hello/");
    await expect(page.getByText("Your progress will not be saved.")).toBeVisible();
    await page.getByRole("button", { name: "Mark as completed" }).click();
    await expect(page.getByText("You completed this lesson.")).toBeVisible();
    await expectAccessible(page);
    await page.goto("/es/");
    await expect(page.getByText("Tu progreso no se guardará.")).toBeVisible();
  });

  test("damaged data shows a notice and is kept until progress is erased", async ({ page }) => {
    await openWith(page, "/course/", "{damaged");
    const notice = page.getByText("Your saved progress could not be read.");
    await expect(notice).toBeVisible();
    await expect(page.getByRole("link", { name: "Start the first lesson" })).toBeVisible();
    const values = () => page.evaluate(() => Object.values({ ...localStorage }));
    expect(await values()).toEqual(["{damaged"]);
    await page.reload();
    await expect(notice).toBeVisible();

    await page.getByRole("button", { name: "Erase progress" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Erase" }).click();
    await expect(notice).toHaveCount(0);
    expect(await values()).toEqual([]);
  });

  test("no notice is shown when saving works", async ({ page }) => {
    await page.goto("/course/");
    await expect(page.getByRole("button", { name: "Export progress" })).toBeEnabled();
    await expect(page.locator("[data-progress-notice]")).toBeEmpty();
  });
});

test("progress and code are never sent to a server", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(`${request.method()} ${request.url()} ${request.postData() ?? ""}`));
  await openWith(page, "/learn/first-steps/hello/", progress({ labs: { "hello-practice": { attempted: true, code } } }));
  await page.getByRole("button", { name: "Mark as completed" }).click();
  await page.goto("/course/");
  await expect(outlineItem(page, "Say hello")).toContainText("Completed");
  expect(requests.length).toBeGreaterThan(0);
  expect(requests.filter((request) => !request.startsWith("GET http://localhost:4321/"))).toEqual([]);
  expect(requests.filter((request) => /ma%C3%B1ana|mañana|completed/i.test(request))).toEqual([]);
});
