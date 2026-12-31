// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import Exercise, { type ExerciseData } from "../../../src/components/exercise/Exercise";
import { saveCode } from "../../../src/progress/labs";
import { progressStore } from "../../../src/progress/use-progress";
import type { Outcome } from "../../../src/python/client";
import type { CheckReport, CheckResult, Notice, PythonError, QueryTable, RunResult } from "../../../src/python/runtime";
import { FakePython } from "./fake-python";

const data: ExerciseData = {
  id: "one",
  title: "Title",
  starter: "# Start",
  solution: 'print("solved")',
  checks: "",
  language: "python",
  tables: [],
  files: {},
  packages: [],
  hints: ["First hint", "Second hint"],
  messages: { "prints-hello": "Print Hello.", "uses-score": "Use the score." },
};

let python: FakePython;
beforeEach(() => {
  python = new FakePython();
  // showModal is missing in jsdom.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  progressStore.erase();
});

const show = (changes: Partial<ExerciseData> = {}, locale: "en" | "es" = "en") =>
  render(<Exercise locale={locale} contentLocale={locale} data={{ ...data, ...changes }} python={python} />);
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const isOff = (name: string) => button(name).getAttribute("aria-disabled") === "true";
const status = () => screen.getAllByRole("status")[0]!.textContent;
const click = (name: string | RegExp) => act(async () => void fireEvent.click(button(name)));
const finish = (outcome: Outcome<RunResult | CheckResult>) => act(async () => python.finish(outcome));
/** Ends a run, or a check when there are reports. */
const finished = (error: PythonError | null = null, checks?: CheckReport[], notices: Notice[] = []) =>
  finish({ status: "finished", result: checks ? { error, notices, checks } : { error, notices } });
const report = (id: string, passed: boolean, problem: CheckReport["problem"] = null) => ({ id, passed, problem });
const edit = (code: string) =>
  act(async () => progressStore.update((progress) => saveCode(progress, "one", code, data.starter)));

describe("running", () => {
  test("shows loading, running, output, and the end", async () => {
    show();
    expect(isOff("Stop")).toBe(true);
    await click("Run");
    act(() => python.events.onLoading!());
    expect(status()).toContain("Loading Python");
    expect(isOff("Run")).toBe(true);
    expect(isOff("Check")).toBe(true);
    expect(isOff("Stop")).toBe(false);
    act(() => python.events.onStart!());
    expect(status()).toBe("Running your code.");
    act(() => {
      python.events.onOutput!("Hello\n", false);
      python.events.onOutput!("Bye\n", false);
    });
    await finished();
    expect(screen.getByRole("region", { name: "Output: Title" }).textContent).toBe("Hello\nBye\n");
    expect(status()).toBe("Your code finished.");
    expect(isOff("Run")).toBe(false);
    expect(isOff("Stop")).toBe(true);
  });

  test("runs the student's current code", async () => {
    show();
    await edit("x = 5");
    await click("Run");
    expect(python.code).toBe("x = 5");
  });

  test("says when there was no output, and clears the output of the previous run", async () => {
    show();
    await click("Run");
    act(() => python.events.onOutput!("old", false));
    await finished();
    await click("Run");
    await finished();
    expect(status()).toBe("Your code finished with no output.");
    expect(screen.queryByText("old")).toBeNull();
  });

  test("says when output was cut", async () => {
    show();
    await click("Run");
    act(() => python.events.onOutput!("spam", true));
    await finished();
    expect(screen.getByText(/only the first 10,000 characters/i)).toBeTruthy();
  });

  test("suggests stopping after 10 seconds of running, not of loading", async () => {
    vi.useFakeTimers();
    show();
    await click("Run");
    act(() => python.events.onLoading!());
    act(() => vi.advanceTimersByTime(15_000));
    expect(status()).not.toContain("endless loop");
    act(() => python.events.onStart!());
    act(() => vi.advanceTimersByTime(9_900));
    expect(status()).not.toContain("endless loop");
    act(() => vi.advanceTimersByTime(200));
    expect(status()).toContain("endless loop");
    await click("Stop");
    expect(status()).toBe("Your code was stopped.");
  });

  test("a failed load keeps the code and offers a retry of the same action", async () => {
    show();
    await edit("x = 5");
    await click("Check");
    await finish({ status: "load-failed" });
    expect(status()).toContain("Python could not be loaded");
    await click("Try again");
    expect(python.runs).toBe(2);
    expect(python.code).toBe("x = 5");
    await finished(null, [report("prints-hello", true)]);
    expect(progressStore.read().progress.labs.one?.passedAt).toBeDefined();
  });

  test("a crash is explained and the student can run again", async () => {
    show();
    await click("Run");
    await finish({ status: "crashed" });
    expect(status()).toContain("Python stopped working");
    expect(isOff("Run")).toBe(false);
  });

  test("only one exercise runs at a time", async () => {
    const [first, second] = [show(), show({ id: "two" })];
    const [a, b] = [within(first.container), within(second.container)];
    await act(async () => void fireEvent.click(a.getByRole("button", { name: "Run" })));
    for (const name of ["Run", "Check", "Stop"]) {
      const control = b.getByRole("button", { name });
      expect(control.getAttribute("aria-disabled")).toBe("true");
      await act(async () => void fireEvent.click(control));
    }
    expect(python.runs).toBe(1);
    expect(python.busy).toBe(true);
    await finished();
    expect(b.getByRole("button", { name: "Run" }).getAttribute("aria-disabled")).toBe("false");
  });
});

describe("errors", () => {
  const error = { type: "NameError", message: "name 'nme' is not defined", line: 2 };

  test.each([
    ["en", "Run", "Error on line 2", /spelling/],
    ["es", "Ejecutar", "Error en la línea 2", /ortografía|escrito/],
  ] as const)("shows Python's message, the line, and an explanation (%s)", async (locale, run, title, explanation) => {
    show({}, locale);
    await edit('name = "Ana"\nprint(nme)');
    await click(run);
    act(() => python.events.onOutput!("before\n", false));
    await finished(error);
    expect(screen.getByText(title)).toBeTruthy();
    expect(screen.getByText("NameError: name 'nme' is not defined")).toBeTruthy();
    expect(screen.getByText("print(nme)", { selector: "[data-error-line] code" })).toBeTruthy();
    expect(screen.getByText(explanation)).toBeTruthy();
    expect(screen.getByText("before")).toBeTruthy();
  });

  test("an error during a check is explained and does not pass", async () => {
    show();
    await click("Check");
    await finished(error, []);
    expect(screen.getByText("Error on line 2")).toBeTruthy();
    expect(progressStore.read().progress.labs.one).toEqual({ attempted: true });
  });

  test("input() is explained without a Python message", async () => {
    show();
    await click("Run");
    await finished({ type: "InputNotSupported", message: "", line: 1 });
    expect(screen.getByText(/use variables instead of/)).toBeTruthy();
    expect(screen.queryByText(/InputNotSupported/)).toBeNull();
  });
});

describe("checking", () => {
  test("all checks passing completes the exercise", async () => {
    show();
    await click("Check");
    await finished(null, [report("prints-hello", true), report("uses-score", true)]);
    expect(status()).toBe("All checks passed. You completed this exercise.");
    expect(screen.getAllByText("Passed:")).toHaveLength(2);
    expect(progressStore.read().progress.labs.one?.passedAt).toBeDefined();
  });

  test("failed checks say what was expected", async () => {
    show();
    await click("Check");
    const problem = { type: "missing-variable", name: "score" } as const;
    await finished(null, [report("prints-hello", true), report("uses-score", false, problem)]);
    expect(status()).toBe("1 of 2 checks passed.");
    const failed = screen.getByText("Not passed:").closest("li")!;
    expect(failed.textContent).toContain("Use the score.");
    expect(failed.textContent).toContain("score");
    expect(failed.textContent).toContain("needs the variable");
    expect(progressStore.read().progress.labs.one).toEqual({ attempted: true });
  });

  test.each([
    ["en", "Check", "Not passed:", "Error on line 2", /divides by zero/],
    ["es", "Comprobar", "No superada:", "Error en la línea 2", /divide entre cero/],
  ] as const)("a student error is shown inside the check that failed (%s)", async (locale, check, label, title, explanation) => {
    show({}, locale);
    await edit("def share(n):\n    return 1 / n");
    await click(check);
    const error = { type: "ZeroDivisionError", message: "division by zero", line: 2 };
    await finished(null, [report("prints-hello", true), report("uses-score", false, { type: "student-error", error })]);
    const failed = within(screen.getByText(label).closest("li")!);
    expect(failed.getByText("Use the score.")).toBeTruthy();
    expect(failed.getByText(title)).toBeTruthy();
    expect(failed.getByText("ZeroDivisionError: division by zero")).toBeTruthy();
    expect(failed.getByText("return 1 / n", { selector: "[data-error-line] code" })).toBeTruthy();
    expect(failed.getByText(explanation)).toBeTruthy();
    expect(screen.getAllByText(title)).toHaveLength(1);
  });

  test("the solution appears only after the first check", async () => {
    show();
    expect(screen.queryByText("Show a sample solution")).toBeNull();
    await click("Run");
    await finished();
    expect(screen.queryByText("Show a sample solution")).toBeNull();
    await click("Check");
    await finished(null, [report("prints-hello", false)]);
    expect(screen.getByText("Show a sample solution")).toBeTruthy();
    expect(screen.getByText(data.solution)).toBeTruthy();
  });
});

test("areas of two exercises on a page have different names", async () => {
  for (const [id, title] of [["one", "First"], ["two", "Second"]] as const) {
    const exercise = within(show({ id, title, files: { "sales.csv": "a" } }).container);
    await act(async () => void fireEvent.click(exercise.getByRole("button", { name: "Run" })));
    act(() => python.events.onOutput!("Hi", false));
    await finished({ type: "NameError", message: "", line: 1 });
  }
  const names = screen.getAllByRole("region").map((region) => region.getAttribute("aria-label"));
  expect(names).toContain("Output: First");
  expect(names).toContain("Error on line 1: Second");
  expect(new Set(names).size).toBe(names.length);
});

test("data files are shown and given to the code", async () => {
  const files = { "sales.csv": "city, units\nLima, 3\n" };
  show({ files });
  expect(screen.getByText("Data file sales.csv")).toBeTruthy();
  const region = screen.getByRole("region", { name: "Data file sales.csv: Title" });
  expect(region.textContent).toBe(files["sales.csv"]);
  expect(region.tabIndex).toBe(0);
  for (const action of ["Run", "Check"]) {
    await click(action);
    expect(python.files).toEqual(files);
    await finished();
  }
});

test.each([
  ["en", "Run", "data tools"],
  ["es", "Ejecutar", "herramientas de datos"],
] as const)("an exercise with packages says that data tools are loading (%s)", async (locale, run, message) => {
  show({ packages: ["pandas"] }, locale);
  await click(run);
  expect(python.packages).toEqual(["pandas"]);
  act(() => python.events.onLoading!());
  expect(status()).toContain(message);
  act(() => python.events.onStart!());
  expect(status()).not.toContain(message);
  await finished();
});

test.each([
  ["en", "Check", "Line 2 did not change the table", /Exercise passed/],
  ["es", "Comprobar", "La línea 2 no cambió la tabla", /Ejercicio superado/],
] as const)("an ignored change is pointed out and does not decide the result (%s)", async (locale, check, message, passed) => {
  show({}, locale);
  await click(check);
  await finished(null, [report("prints-hello", true)], [{ type: "ignored-change", line: 2 }]);
  expect(screen.getByText(message)).toBeTruthy();
  expect(screen.getByText(passed)).toBeTruthy();

  await click(check);
  await finished(null, [report("prints-hello", true)]);
  expect(screen.queryByText(message)).toBeNull();
});

test("an exercise without data files shows no file area", () => {
  show();
  expect(screen.queryByText(/Data file/)).toBeNull();
});

test("hints appear one at a time", async () => {
  show();
  expect(screen.queryByText("First hint")).toBeNull();
  await click("Show a hint (1 of 2)");
  expect(screen.getByText("First hint")).toBeTruthy();
  expect(screen.queryByText("Second hint")).toBeNull();
  await click("Show a hint (2 of 2)");
  expect(screen.getByText("Second hint")).toBeTruthy();
  expect(isOff("No more hints")).toBe(true);
});

test("reset asks first, restores the starter code, and keeps the pass", async () => {
  show();
  expect(isOff("Reset code")).toBe(true);
  await edit("x = 5");
  await click("Check");
  await finished(null, [report("prints-hello", true)]);

  const close = (value: string) =>
    act(async () => {
      const dialog = screen.getByRole<HTMLDialogElement>("dialog");
      dialog.returnValue = value;
      fireEvent(dialog, new Event("close"));
    });
  await click("Reset code");
  await close("cancel");
  expect(progressStore.read().progress.labs.one?.code).toBe("x = 5");
  await click("Reset code");
  await close("confirm");
  const lab = progressStore.read().progress.labs.one!;
  expect(lab.code).toBeUndefined();
  expect(lab.passedAt).toBeDefined();
});

describe("SQL", () => {
  const sql: Partial<ExerciseData> = {
    language: "sql",
    files: { "customers.csv": "customer_id,city\n1,\n" },
    tables: [
      {
        name: "customers",
        columns: [
          { name: "customer_id", type: "INTEGER" },
          { name: "city", type: "TEXT" },
        ],
        rows: [["1", null]],
      },
    ],
    database: { file: null, columns: { customers: ["INTEGER", "TEXT"] } },
  };
  const table = (changes: Partial<QueryTable> = {}): QueryTable => ({
    columns: ["name", "city"],
    rows: [["Ana", "Lima"], ["Luis", null]],
    count: 2,
    more: false,
    ...changes,
  });
  const returned = (result: QueryTable, checks?: CheckReport[]) =>
    finish({ status: "finished", result: { error: null, notices: [], table: result, ...(checks && { checks }) } });
  const texts = (element: HTMLElement, role: string) =>
    within(element).getAllByRole(role).map((cell) => cell.textContent);

  test("the tables are shown instead of the files, and given to the query", async () => {
    show(sql);
    expect(screen.queryByText(/Data file/)).toBeNull();
    const region = screen.getByRole("region", { name: "Table customers: Title" });
    expect(region.tabIndex).toBe(0);
    expect(texts(region, "columnheader")).toEqual(["customer_id INTEGER", "city TEXT"]);
    expect(texts(region, "cell")).toEqual(["1", "NULL"]);
    for (const action of ["Run", "Check"]) {
      await click(action);
      expect(python.files).toEqual(sql.files);
      expect(python.database).toEqual(sql.database);
      await returned(table());
    }
  });

  test.each([
    ["en", "Run", "Result: Title", "Your query returned 2 rows."],
    ["es", "Ejecutar", "Resultado: Title", "Tu consulta devolvió 2 filas."],
  ] as const)("the result is a table, and the number of rows is announced (%s)", async (locale, run, name, message) => {
    show(sql, locale);
    await click(run);
    await returned(table());
    const region = screen.getByRole("region", { name });
    expect(texts(region, "columnheader")).toEqual(["name", "city"]);
    expect(texts(region, "cell")).toEqual(["Ana", "Lima", "Luis", "NULL"]);
    expect(status()).toBe(message);
    expect(screen.queryByText(/first 100/)).toBeNull();
    await click(run);
    expect(screen.queryByRole("region", { name })).toBeNull();
    await finished();
  });

  test("a result can have one row, no rows, or too many", async () => {
    show(sql);
    const row = ["Ana", "Lima"];
    for (const [result, message, cut] of [
      [table({ rows: [row], count: 1 }), "Your query returned 1 row.", false],
      [table({ rows: [], count: 0 }), "Your query returned no rows.", false],
      [table({ rows: Array(100).fill(row), count: 100 }), "Your query returned 100 rows.", false],
      [table({ rows: Array(100).fill(row), count: 101 }), "Your query returned 101 rows.", true],
      [table({ rows: Array(100).fill(row), count: 1000, more: true }), "Your query returned more than 1,000 rows.", true],
    ] as const) {
      await click("Run");
      await returned(result);
      expect(status()).toBe(message);
      expect(screen.queryAllByText("Only the first 100 rows are shown.")).toHaveLength(cut ? 1 : 0);
      expect(screen.getByRole("region", { name: "Result: Title" })).toBeTruthy();
    }
  });

  test("a check shows the result too, and passing completes the exercise", async () => {
    show(sql);
    await click("Check");
    await returned(table(), [report("prints-hello", true)]);
    expect(status()).toBe("All checks passed. You completed this exercise.");
    expect(screen.getByRole("region", { name: "Result: Title" })).toBeTruthy();
    expect(progressStore.read().progress.labs.one?.passedAt).toBeDefined();
  });

  test.each([
    ["en", "Run", "Error on line 1", /columns shown in the exercise/],
    ["es", "Ejecutar", "Error en la línea 1", /columnas que muestra el ejercicio/],
  ] as const)("an error shows only the message of the database (%s)", async (locale, run, title, explanation) => {
    show(sql, locale);
    await click(run);
    await finished({ type: "OperationalError", message: "no such column: nme", line: 1, sql: true });
    expect(screen.getByText(title)).toBeTruthy();
    expect(screen.getByText("no such column: nme")).toBeTruthy();
    expect(screen.getByText(explanation)).toBeTruthy();
  });

  test("an empty query asks for one, without a message of the database", async () => {
    show(sql);
    await click("Run");
    await finished({ type: "NoQuery", message: "", line: null, sql: true });
    expect(screen.getByText(/Write a query first/)).toBeTruthy();
    expect(screen.queryByText(/NoQuery/)).toBeNull();
  });

  test.each(["en", "es"] as const)("messages are about a query, not about Python (%s)", async (locale) => {
    vi.useFakeTimers();
    show(sql, locale);
    const [run, stop] = locale === "en" ? ["Run", "Stop"] : ["Ejecutar", "Detener"];
    const seen: (string | null)[] = [];
    await click(run);
    act(() => python.events.onLoading!());
    seen.push(status());
    act(() => python.events.onStart!());
    seen.push(status());
    act(() => vi.advanceTimersByTime(10_100));
    seen.push(status());
    await click(stop);
    seen.push(status());
    for (const outcome of ["load-failed", "crashed"] as const) {
      await click(run);
      await finish({ status: outcome });
      seen.push(status());
    }
    expect(new Set(seen).size).toBe(6);
    for (const message of seen) expect(message).not.toMatch(/Python|code|código|loop|bucle/);
  });
});

test("a Python exercise with a database shows its tables and its printed output", async () => {
  const files = { "sales.csv": "units\n1\n" };
  const tables = [{ name: "sales", columns: [{ name: "units", type: "INTEGER" as const }], rows: [["1"]] }];
  show({ files, tables, database: { file: "shop.db", columns: { sales: ["INTEGER"] } } });
  expect(screen.queryByText(/Data file/)).toBeNull();
  expect(screen.getByText("Database shop.db")).toBeTruthy();
  expect(screen.getByRole("region", { name: "Table sales: Title" })).toBeTruthy();
  await click("Run");
  act(() => python.events.onOutput!("Hi", false));
  await finished();
  expect(screen.getByRole("region", { name: "Output: Title" })).toBeTruthy();
});
