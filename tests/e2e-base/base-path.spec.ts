import { expect, test } from "@playwright/test";
import { waitUntilInteractive } from "../e2e/ready";
import { folder as base } from "./folder";

test("every page, link, and file is found under the base path", async ({ page, baseURL }) => {
  test.setTimeout(60_000);
  const origin = new URL(baseURL!).origin;
  const queue = [`${base}/`];
  const seen = new Set(queue);
  while (queue.length > 0) {
    const path = queue.pop()!;
    const response = await page.request.get(path);
    expect(response.status(), path).toBe(200);
    if (!response.headers()["content-type"]?.startsWith("text/html")) continue;
    for (const [, value] of (await response.text()).matchAll(/(?:href|src|component-url|renderer-url)="([^"#]+)/g)) {
      const url = new URL(value!, origin + path);
      if (url.origin !== origin || seen.has(url.pathname)) continue;
      seen.add(url.pathname);
      queue.push(url.pathname);
    }
  }
  for (const path of ["/course/", "/learn/python-basics/loops/", "/learn/python-basics/lab/", "/learn/python-basics/quiz/"]) {
    expect([...seen]).toContain(base + path);
    expect([...seen]).toContain(`${base}/es${path}`);
  }
});

test("addresses for search engines include the base path", async ({ page }) => {
  await page.goto("es/course/");
  const href = (selector: string) => page.locator(selector).getAttribute("href");
  const site = `https://example.test${base}`;
  expect(await href('link[rel="canonical"]')).toBe(`${site}/es/course/`);
  expect(await href('link[hreflang="en"][rel="alternate"]')).toBe(`${site}/course/`);
  expect(await href('link[hreflang="x-default"]')).toBe(`${site}/course/`);
});

test("a student moves between pages and languages and runs Python", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("./");
  await page.getByRole("link", { name: "Start the first lesson" }).click();
  await expect(page).toHaveURL(`${base}/learn/python-basics/first-program/`);
  await page.getByRole("link", { name: "Español" }).click();
  await expect(page).toHaveURL(`${base}/es/learn/python-basics/first-program/`);

  // The editors load in any order, so the first one found could belong to the second exercise.
  await waitUntilInteractive(page, "/learn/");
  await page.getByRole("textbox", { name: /^Editor de código/ }).first().click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText('print("Hello")');
  await page.getByRole("button", { name: "Ejecutar", exact: true }).first().click();
  await expect(page.getByRole("region", { name: "Resultado" })).toHaveText("Hello\n", { timeout: 30_000 });
});
