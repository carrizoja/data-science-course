import { expect, test, type Page } from "@playwright/test";
import type { PythonClient } from "../../src/python/client";
import type { PackageName } from "../../src/python/packages";

declare global {
  interface Window {
    python: PythonClient;
    log: string[];
    done: Promise<unknown>;
  }
}

test.beforeEach(async ({ page }) => {
  await page.goto("/test/python/");
  await page.waitForFunction(() => window.python);
});

/** Starts code without waiting for it. Events are collected in `window.log`. */
async function start(page: Page, code: string, checks?: string, packages: PackageName[] = []) {
  await page.evaluate(
    ([code, checks, packages]) => {
      const log: string[] = (window.log = []);
      const events = {
        onLoading: () => log.push("loading"),
        onStart: () => log.push("start"),
        onOutput: (text: string, cut: boolean) => log.push(cut ? "cut" : text),
      };
      window.done =
        checks === undefined
          ? window.python.run(code, events, {}, packages)
          : window.python.check(code, checks, events, {}, packages);
    },
    [code, checks, packages] as const,
  );
}
const outcome = (page: Page) => page.evaluate(() => window.done);
const log = (page: Page) => page.evaluate(() => window.log);
const waitFor = (page: Page, entry: string) =>
  page.waitForFunction((entry) => window.log.includes(entry), entry, { timeout: 25_000 });

test("Python loads on the first run only, and runs share nothing", async ({ page }) => {
  await start(page, 'age = 5\nprint("Hello")');
  expect(await outcome(page)).toEqual({ status: "finished", result: { error: null, notices: [] } });
  expect(await log(page)).toEqual(["loading", "start", "Hello\n"]);

  await start(page, "print(age)");
  expect(await outcome(page)).toMatchObject({ result: { error: { type: "NameError", line: 1 } } });
  expect(await log(page)).toEqual(["start"]);
});

test("code can be checked", async ({ page }) => {
  await start(page, 'print("Hello")', 'def prints_hello(result):\n    return result.output == "Hello\\n"');
  expect(await outcome(page)).toEqual({
    status: "finished",
    result: { error: null, notices: [], checks: [{ id: "prints-hello", passed: true, problem: null }] },
  });
});

test("code reads its own files, and another exercise cannot open them", async ({ page }) => {
  const read = 'print(open("sales.csv").read())';
  const result = await page.evaluate(async (code) => {
    let output = "";
    const events = { onOutput: (text: string) => (output += text) };
    const first = await window.python.run(code, events, { "sales.csv": "Bogotá,3" });
    const second = await window.python.run(code, {}, { "other.csv": "" });
    return { output, first, second };
  }, read);
  expect(result).toMatchObject({
    output: "Bogotá,3\n",
    first: { result: { error: null } },
    second: { result: { error: { type: "FileNotFoundError", line: 1 } } },
  });
});

test("an endless loop leaves the page responsive and can be stopped", async ({ page }) => {
  await start(page, 'print("before")\nwhile True: pass');
  await waitFor(page, "before\n");
  await page.evaluate(() => window.scrollTo(0, 1000));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(1000);
  await expect(page.evaluate(() => window.python.run("1"))).rejects.toThrow(/already running/);

  await page.evaluate(() => window.python.stop());
  expect(await outcome(page)).toEqual({ status: "stopped" });
  expect(await page.evaluate(() => window.python.busy)).toBe(false);
  await start(page, "print(1)");
  expect(await outcome(page)).toMatchObject({ status: "finished" });
  expect(await log(page)).toEqual(["loading", "start", "1\n"]);
});

test("endless printing stops growing and can be stopped", async ({ page }) => {
  await start(page, 'while True:\n    print("spam")');
  await waitFor(page, "cut");
  const { length } = await log(page);
  await page.waitForTimeout(300);
  expect(await log(page)).toHaveLength(length);
  await page.evaluate(() => window.python.stop());
  expect(await outcome(page)).toEqual({ status: "stopped" });
});

test("Python can be stopped while it loads", async ({ page }) => {
  await start(page, "print(1)");
  await page.evaluate(() => window.python.stop());
  expect(await outcome(page)).toEqual({ status: "stopped" });
  expect(await log(page)).toEqual(["loading"]);
});

for (const file of ["pyodide.mjs", "pyodide.asm.wasm", "python_stdlib.zip"]) {
  test(`a failed download of ${file} is reported and can be retried`, async ({ page, context }) => {
    let blocked = 0;
    await context.route(`**/pyodide/*/${file}`, (route) => {
      blocked++;
      return route.abort();
    });
    await start(page, "print(1)");
    expect(await outcome(page)).toEqual({ status: "load-failed" });
    expect(blocked).toBeGreaterThan(0);
    await context.unroute(`**/pyodide/*/${file}`);
    await start(page, "print(1)");
    expect(await outcome(page)).toMatchObject({ status: "finished" });
  });
}

test("a download that is cut off is reported", async ({ page, context }) => {
  const header = Buffer.from([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00, 0x01]);
  await context.route("**/pyodide.asm.wasm", (route) =>
    route.fulfill({ contentType: "application/wasm", body: header }),
  );
  await start(page, "print(1)");
  expect(await outcome(page)).toEqual({ status: "load-failed" });
});

test("no Python files are requested before the first run or check", async ({ page, context }) => {
  const requests: string[] = [];
  context.on("request", (request) => requests.push(request.url()));
  const pythonFiles = () => requests.filter((url) => /pyodide|worker/.test(url));

  await page.goto("/learn/first-steps/hello/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Mark as completed" }).click();
  await page.goto("/test/python/", { waitUntil: "networkidle" });
  expect(requests.length).toBeGreaterThan(0);
  expect(pythonFiles()).toEqual([]);

  await start(page, "print(1)");
  await outcome(page);
  // Proves that this test would notice the files.
  expect(pythonFiles().some((url) => url.endsWith("pyodide.asm.wasm"))).toBe(true);
  expect(pythonFiles().every((url) => url.startsWith("http://localhost:4321/"))).toBe(true);
});

const table = 'import pandas as pd\nprint(pd.DataFrame({"units": [3, 4]})["units"].sum())';

test("packages load only for code that needs them, and only once", async ({ page, context }) => {
  const packageFiles: string[] = [];
  context.on("request", (request) => {
    if (request.url().endsWith(".whl")) packageFiles.push(request.url());
  });
  await start(page, "print(1)");
  await outcome(page);
  expect(packageFiles).toEqual([]);

  await start(page, table, undefined, ["pandas"]);
  expect(await outcome(page)).toMatchObject({ status: "finished", result: { error: null } });
  expect(await log(page)).toEqual(["loading", "start", "7\n"]);
  expect(packageFiles).toHaveLength(5);
  expect(packageFiles.every((url) => url.startsWith("http://localhost:4321/"))).toBe(true);

  await start(page, "import numpy as np\nprint(np.array([1, 2]) * 2)", undefined, ["numpy"]);
  await outcome(page);
  expect(await log(page)).toEqual(["start", "[2 4]\n"]);
  expect(packageFiles).toHaveLength(5);
});

for (const [problem, fulfill] of [
  ["failed", undefined],
  ["damaged", { body: "not a package" }],
] as const) {
  test(`a ${problem} package download is reported and can be retried`, async ({ page, context }) => {
    await context.route("**/pandas-*.whl", (route) => (fulfill ? route.fulfill(fulfill) : route.abort()));
    await start(page, table, undefined, ["pandas"]);
    expect(await outcome(page)).toEqual({ status: "load-failed" });
    expect(await log(page)).toEqual(["loading"]);
    await context.unroute("**/pandas-*.whl");
    await start(page, table, undefined, ["pandas"]);
    expect(await outcome(page)).toMatchObject({ status: "finished", result: { error: null } });
  });
}

test("Python can be stopped while a package loads", async ({ page, context }) => {
  await start(page, "print(1)");
  await outcome(page);
  await context.route("**/pandas-*.whl", () => {});
  const requested = context.waitForEvent("request", (request) => request.url().includes("/pandas-"));
  await start(page, table, undefined, ["pandas"]);
  await requested;
  await page.evaluate(() => window.python.stop());
  expect(await outcome(page)).toEqual({ status: "stopped" });
  await context.unroute("**/pandas-*.whl");
  await start(page, table, undefined, ["pandas"]);
  expect(await outcome(page)).toMatchObject({ status: "finished", result: { error: null } });
});
