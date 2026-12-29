import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { waitUntilInteractive } from "../e2e/ready";

const pyodideVersion = (
  JSON.parse(readFileSync("node_modules/pyodide/package.json", "utf8")) as { version: string }
).version;
const specialHeaders = [
  "cross-origin-opener-policy",
  "cross-origin-embedder-policy",
  "cross-origin-resource-policy",
];

test("the production build runs Python on plain static files without special headers", async ({ page }) => {
  test.setTimeout(60_000);
  const response = await page.goto("/learn/python-basics/first-program/");
  expect(response?.status()).toBe(200);
  for (const header of specialHeaders) {
    expect(response?.headers()[header], header).toBeUndefined();
  }
  expect(await page.evaluate(() => window.crossOriginIsolated)).toBe(false);

  const wasm = await page.request.get(`/pyodide/${pyodideVersion}/pyodide.asm.wasm`);
  expect(wasm.status()).toBe(200);
  expect(wasm.headers()["content-type"]).toBe("application/wasm");
  for (const header of specialHeaders) {
    expect(wasm.headers()[header], header).toBeUndefined();
  }

  // The editors load in any order, so the first one found could belong to the second exercise.
  await waitUntilInteractive(page, "/learn/");
  const editor = page.getByRole("textbox", { name: /^Code editor/ }).first();
  await editor.click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText('print("Hello")');
  await page.getByRole("button", { name: "Run", exact: true }).first().click();
  await expect(page.getByRole("region", { name: "Output" })).toHaveText("Hello\n", { timeout: 30_000 });
});
