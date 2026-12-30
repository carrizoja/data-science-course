import AxeBuilder from "@axe-core/playwright";
import { expect as baseExpect, test, type Page } from "@playwright/test";

/** The first run on a page loads Python, which takes several seconds when many tests run at once. */
const expect = baseExpect.configure({ timeout: 20_000 });

const lesson = "/learn/first-steps/hello/";
const editor = (page: Page) => page.getByRole("textbox", { name: /^(Code editor|Editor de código)/ });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function write(page: Page, code: string) {
  await editor(page).click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText(code);
}

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
    .analyze();
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
}

test("a student runs, fixes, checks, and passes an exercise", async ({ page }) => {
  await page.goto(lesson);
  await write(page, 'print("Helo")\nprint(nme)');
  await button(page, "Run").click();
  await expect(page.getByText("Loading Python.")).toBeVisible();
  await expect(page.getByText("Error on line 2")).toBeVisible();
  await expect(page.getByRole("region", { name: "Output" })).toHaveText("Helo\n");
  await expect(page.getByText("NameError: name 'nme' is not defined")).toBeVisible();
  await expect(page.getByText("Check the spelling")).toBeVisible();
  await expectAccessible(page);

  await write(page, 'print("Helo")');
  await button(page, "Check").click();
  await expect(page.getByText("0 of 1 checks passed.")).toBeVisible();
  await expect(page.locator("li", { hasText: "Not passed:" })).toContainText("Print Hello.");
  await page.getByText("Show a sample solution").click();
  await button(page, "Show a hint (1 of 1)").click();
  await expect(page.getByText("Use print.")).toBeVisible();
  await expectAccessible(page);

  await write(page, 'print("Hello")');
  await button(page, "Check").click();
  await expect(page.getByText("All checks passed.")).toBeVisible();
  await expectAccessible(page);
  await page.setViewportSize({ width: 320, height: 640 });
  const overflow = () =>
    page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(await overflow()).toBe(0);
});

test("a student reads a data file, sees why a check failed, and passes", async ({ page }) => {
  await page.goto("/learn/first-steps/numbers/");
  const file = page.getByRole("region", { name: /^Data file sales\.csv/ });
  await expect(file).toContainText("coffee,3");
  await file.focus();
  await page.keyboard.press("End");
  await page.keyboard.press("ArrowDown");
  await expect.poll(() => file.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);

  const program = (total: string) => `import csv\ntotal = 0\nfor row in csv.DictReader(open("sales.csv")):\n${total}\nprint(total)`;
  // Works for the file on the page, but not for the shorter file that the check uses.
  await write(page, program("    total = total + int(row['units'])\n1 / (total // 100)"));
  await button(page, "Check").click();
  await expect(page.getByText("1 of 2 checks passed.")).toBeVisible();
  const failed = page.locator("li", { hasText: "Not passed:" });
  await expect(failed).toContainText("Calculate the sum from the file.");
  await expect(failed).toContainText("Error on line 5");
  await expect(failed).toContainText("ZeroDivisionError");
  await expectAccessible(page);
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

  await write(page, program("    total = total + int(row['units'])"));
  await button(page, "Check").click();
  await expect(page.getByText("All checks passed.")).toBeVisible();
});

test("an endless loop can be stopped from the page", async ({ page }) => {
  await page.goto(lesson);
  await write(page, "while True: pass");
  await button(page, "Run").click();
  await expect(page.getByText("Running your code.")).toBeVisible();
  await button(page, "Stop").click();
  await expect(page.getByText("Your code was stopped.")).toBeVisible();
  await expect(button(page, "Run")).toBeEnabled();
});

test("code and passes survive a reload and a change of language, and reset restores the starter code", async ({ page }) => {
  await page.goto(lesson);
  await write(page, 'print("Hello")  # mío');
  await button(page, "Check").click();
  await expect(page.getByText("Exercise passed")).toBeVisible();

  await page.reload();
  await expect(editor(page)).toContainText('print("Hello")  # mío');
  await expect(page.getByText("Exercise passed")).toBeVisible();
  await page.getByRole("link", { name: "Español" }).click();
  await expect(editor(page)).toContainText('print("Hello")  # mío');
  await expect(page.getByText("Ejercicio superado")).toBeVisible();

  await button(page, "Restablecer código").click();
  await page.getByRole("dialog").getByRole("button", { name: "Cancelar" }).click();
  await expect(editor(page)).toContainText("mío");
  await button(page, "Restablecer código").click();
  await page.getByRole("dialog").getByRole("button", { name: "Restablecer" }).click();
  await expect(editor(page)).toHaveText("# Write your code here");
  await page.reload();
  await expect(editor(page)).toHaveText("# Write your code here");
  await expect(page.getByText("Ejercicio superado")).toBeVisible();
});

test("an exercise can be completed with the keyboard, and focus stays on the button used", async ({ page, browserName }) => {
  await page.goto(lesson);
  // Safari only moves focus to buttons with Alt+Tab unless a setting is changed.
  const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
  const tabTo = async (target: ReturnType<typeof button>) => {
    for (let presses = 0; presses < 40; presses++) {
      if (await target.evaluate((element) => element === document.activeElement)) return;
      await page.keyboard.press(tab);
    }
    throw new Error("The control cannot be reached with the keyboard");
  };
  await expect(editor(page)).toBeVisible();
  await tabTo(editor(page));
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type('if True:\nprint("Hello")');
  await expect(editor(page).locator(".cm-line").nth(1)).toHaveText('    print("Hello")');
  await tabTo(button(page, "Check"));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status").filter({ hasText: "All checks passed." })).toBeVisible();
  await expect(button(page, "Check")).toBeFocused();
});

test("passing the graded lab updates the outline", async ({ page }) => {
  await page.goto("/learn/first-steps/lab/");
  await expect(page.getByText("not ready yet")).toHaveCount(0);
  await write(page, 'print("Hello")');
  await button(page, "Check").click();
  await expect(page.getByText("All checks passed.")).toBeVisible();
  await expectAccessible(page);
  await page.goto("/course/");
  await expect(page.locator("[data-module] li", { hasText: "Put it together" })).toContainText("Completed");
  await expect(page.locator('[data-module="first-steps"]')).toContainText("1 of 5 parts completed");
});

test("a failed download offers a retry that works", async ({ page, context }) => {
  await context.route("**/pyodide/**", (route) => route.abort());
  await page.goto(lesson);
  await write(page, "print(5)");
  await button(page, "Run").click();
  await expect(page.getByText("Python could not be loaded.")).toBeVisible();
  await context.unroute("**/pyodide/**");
  await button(page, "Try again").click();
  await expect(page.getByRole("region", { name: "Output" })).toHaveText("5\n");
  await expect(editor(page)).toHaveText("print(5)");
});

test("a student uses a table, and an ignored change is pointed out", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/learn/english-only/alone/");
  const exercise = page.locator("[data-exercise]", { hasText: "Read a table with pandas" });
  const press = (name: string) => exercise.getByRole("button", { name, exact: true }).click();
  const type = async (code: string) => {
    await exercise.getByRole("textbox").click();
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.insertText(code);
  };
  const read = 'import pandas as pd\ndf = pd.read_csv("sales.csv")\n';

  await type(`${read}df[df["units"] > 3]["price"] = 0\nprint(df)`);
  await press("Run");
  await expect(exercise.getByText("Loading Python and its data tools.")).toBeVisible();
  // The first use of pandas loads Python and its packages, which is slow on a busy computer.
  await expect(exercise.getByText("Line 3 did not change the table")).toBeVisible({ timeout: 60_000 });
  await expect(exercise.getByRole("region", { name: /^Output/ })).toContainText("juice    4.0    3.0");
  await expectAccessible(page);
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

  await type(`${read}total = df["units"].sum()`);
  await press("Check");
  await expect(exercise.getByText("All checks passed.")).toBeVisible();
  await expect(exercise.getByText("did not change the table")).toHaveCount(0);
});
