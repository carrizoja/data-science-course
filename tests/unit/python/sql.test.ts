import { beforeAll, describe, expect, test } from "vitest";
import { columnTypes, parseTables } from "../../../src/course/tables";
import { ui } from "../../../src/i18n";
import { explainError } from "../../../src/python/explain";
import type { Database, PythonRunner } from "../../../src/python/runtime";
import { loadPython } from "./load";

let python: PythonRunner;
beforeAll(async () => {
  python = await loadPython();
}, 60_000);

const files = {
  "customers.csv": "customer_id,name,city\n1,Ana,Lima\n2,Luis,\n3,Eva,Quito\n",
  "orders.csv": "order_id,customer_id,units,total\n1,1,5,20.5\n2,1,2,5\n3,9,1,7\n",
};
const database: Database = { file: null, columns: columnTypes(parseTables(files)) };

const run = (query: string) => python.run(query, () => {}, files, database);
const check = (query: string, checks: string) => python.check(query, checks, () => {}, files, database);

describe("a query", () => {
  test("returns its columns and rows, with missing values", () => {
    expect(run("SELECT name, city\nFROM customers")).toEqual({
      error: null,
      notices: [],
      table: {
        columns: ["name", "city"],
        rows: [["Ana", "Lima"], ["Luis", null], ["Eva", "Quito"]],
        count: 3,
        more: false,
      },
    });
  });

  test("keeps the difference between whole numbers and decimals", () => {
    expect(run("SELECT units / 2, total, total / 2 FROM orders WHERE order_id = 2").table!.rows).toEqual([["1", "5.0", "2.5"]]);
  });

  test("can return no rows", () => {
    expect(run("SELECT name FROM customers WHERE city = NULL")).toMatchObject({
      error: null,
      table: { columns: ["name"], rows: [], count: 0 },
    });
  });

  test.each(["SELECT name FROM customers;", "SELECT name FROM customers; -- done\n", "-- all\nselect NAME from Customers"])(
    "runs with a semicolon, comments, or small letters: %s",
    (query) => expect(run(query)).toMatchObject({ error: null, table: { count: 3 } }),
  );

  test.each(["", "  \n", "-- Write your query here"])("is missing: %j", (query) => {
    const result = run(query);
    expect(result.error).toEqual({ type: "NoQuery", message: "", line: null, sql: true });
    expect(result.table).toBeUndefined();
  });

  test("stops at the row limit, even without an end", () => {
    const numbers = (end: string) => `WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n${end}) SELECT x FROM n`;
    expect(run(numbers(" LIMIT 101")).table).toMatchObject({ count: 101, more: false });
    expect(run(numbers(" LIMIT 101")).table!.rows).toHaveLength(100);
    expect(run(numbers(" LIMIT 1000")).table).toMatchObject({ count: 1000, more: false });
    expect(run(numbers("")).table).toMatchObject({ count: 1000, more: true });
  });

  test("long values are cut", () => {
    const [[value]] = run("SELECT printf('%.500c', 'x')").table!.rows as [[string]];
    expect(value).toBe(`${"x".repeat(200)}…`);
  });
});

test.each([
  "DELETE FROM customers",
  "INSERT INTO customers VALUES (4, 'x', 'y')",
  "UPDATE customers SET name = 'x'",
  "DROP TABLE customers",
  "CREATE TABLE x (a)",
  "PRAGMA query_only = off",
  "ATTACH 'x.db' AS x",
  "BEGIN",
])("%s is refused and changes nothing", (query) => {
  expect(run(query).error).toMatchObject({ message: "not authorized", sql: true });
  expect(run("SELECT * FROM customers").table!.count).toBe(3);
});

test("only one query runs at a time", () => {
  expect(run("SELECT 1; SELECT 2").error).toMatchObject({ message: "You can only execute one statement at a time.", sql: true });
});

test.each([
  ["a misspelled column", "SELECT name\nFROM customers\nWHERE nme = 'Ana'", "no such column: nme", 3],
  ["a misspelled column with its table", "SELECT name\nFROM customers\nWHERE customer.city = 'Lima'", "no such column: customer.city", 3],
  ["a misspelled table", "SELECT name\nFROM custmers", "no such table: custmers", 2],
  ["double quotes", 'SELECT name\nFROM customers\nWHERE city = "Lima"', "no such column: Lima", 3],
  ["a misspelled keyword", "SELECT name\nFORM customers", 'near "customers": syntax error', 2],
  ["an unfinished query", "SELECT name\nFROM customers\nWHERE\n\n", "incomplete input", 3],
  ["a missing closing quote", "SELECT name\nFROM customers\nWHERE city = 'Lima", `unrecognized token: "'Lima"`, 3],
  ["a summary in WHERE", "SELECT name\nFROM customers\nWHERE COUNT(name) > 1", "misuse of aggregate function COUNT()", 3],
  ["a selected summary in WHERE", "SELECT AVG(total)\nFROM orders\nWHERE MAX(total) > 1", "misuse of aggregate: MAX()", 3],
  [
    "a column of both tables",
    "SELECT name\nFROM customers\nJOIN orders ON customers.customer_id = orders.customer_id\nWHERE customer_id = 1",
    "ambiguous column name: customer_id",
    null,
  ],
  ["a word that appears twice", "SELECT nme\nFROM customers\nORDER BY nme", "no such column: nme", null],
  ["a word inside another word", "SELECT nam\nFROM customers\nORDER BY name", "no such column: nam", 1],
])("the error for %s has a line only when it is certain", (_, query, message, line) => {
  expect(run(query)).toMatchObject({ error: { message, line, sql: true } });
});

const mistakes = [
  ["sqlTable", "SELECT name FROM custmers"],
  ["sqlColumn", "SELECT nme FROM customers"],
  ["sqlColumn", "SELECT name FROM customers WHERE city = \"Lima\""],
  ["sqlColumn", "SELECT name FROM customers WHERE city = Lima"],
  ["sqlAmbiguous", "SELECT customer_id FROM customers JOIN orders ON customers.customer_id = orders.customer_id"],
  ["sqlSyntax", "SELECT name FORM customers"],
  ["sqlSyntax", "SELECT name, FROM customers"],
  ["sqlUnfinished", "SELECT name FROM customers WHERE"],
  ["sqlQuote", "SELECT name FROM customers WHERE city = 'Lima"],
  ["sqlSummary", "SELECT name FROM customers WHERE COUNT(name) > 1"],
  ["sqlSummary", "SELECT AVG(total) FROM orders WHERE AVG(total) > 1"],
  ["sqlFunction", "SELECT AVERAGE(total) FROM orders"],
  ["sqlReadOnly", "DELETE FROM customers"],
  ["sqlOneQuery", "SELECT 1; SELECT 2"],
  ["sqlMissing", "-- nothing"],
] as const;

test.each(mistakes)("a real %s mistake is explained in both languages: %s", (kind, query) => {
  const { error } = run(query);
  for (const text of [ui.en, ui.es]) {
    expect(text.errors[kind]).toBeTruthy();
    expect([error!.message, explainError(error!, text)]).toEqual([error!.message, text.errors[kind]]);
  }
});

describe("checks", () => {
  const passed = (query: string, checks: string) => check(query, checks).checks.map((report) => report.passed);

  test("look at the columns, the rows, and the query", () => {
    const checks = `
def looks(result):
    return result.columns == ["name", "city"] and result.rows == [("Ana", "Lima"), ("Luis", None), ("Eva", "Quito")]

def reads(result):
    return "customers" in result.query and result.error is None
`;
    const result = check("SELECT name, city FROM customers", checks);
    expect(result.checks.map((report) => report.passed)).toEqual([true, true]);
    expect(result.table!.count).toBe(3);
  });

  test("same_rows ignores the order unless it matters, and small differences in decimals", () => {
    const checks = `
def any_order(result):
    return same_rows(result, [(7, "c"), (5.0, None), (20.5000001, "a")])

def in_order(result):
    return same_rows(result, [(7, "c"), (5.0, None), (20.5, "a")], ordered=True)

def other_value(result):
    return same_rows(result, [(7, "c"), (5.0, None), (20.6, "a")])

def text_is_not_a_number(result):
    return same_rows(result, [("7.0", "c"), (5.0, None), (20.5, "a")])

def missing_is_not_zero(result):
    return same_rows(result, [(7, "c"), (5.0, 0), (20.5, "a")])

def repeated(result):
    return same_rows(result, [(7, "c"), (7, "c"), (5.0, None)])

def fewer(result):
    return same_rows(result, [(7, "c")])
`;
    const query = "SELECT total, CASE order_id WHEN 1 THEN 'a' WHEN 3 THEN 'c' END FROM orders ORDER BY total DESC";
    expect(passed(query, checks)).toEqual([true, false, false, false, false, false, false]);
  });

  test("run the query with other rows, which keep the column types of the exercise", () => {
    const checks = `
OTHER = {"orders.csv": "order_id,customer_id,units,total\\n1,1,1,3\\n"}

def calculates(result):
    return same_rows(result.rerun_with_files(OTHER), [(1.5,)])
`;
    expect(passed("SELECT total / 2 FROM orders", checks)).toEqual([true]);
    expect(passed("SELECT 1.5 UNION ALL SELECT 2.5", checks)).toEqual([false]);
  });

  test("cannot use what only Python exercises have", () => {
    for (const name of ["variables", "output", "tree"]) {
      expect(check("SELECT 1", `def wrong(result):\n    return bool(result.${name})`).checks).toMatchObject([
        { passed: false, problem: { type: "check-error", name: expect.stringContaining(name) } },
      ]);
    }
  });

  test("do not run when the query fails", () => {
    expect(check("SELECT", "def never(result):\n    return True")).toMatchObject({ error: { sql: true }, checks: [] });
  });

  test("same_rows is not in checks of Python exercises", () => {
    expect(python.check("", "def wrong(result):\n    return same_rows(result, [])", () => {}).checks).toMatchObject([
      { passed: false, problem: { type: "check-error" } },
    ]);
  });
});

describe("a database file in Python", () => {
  const shop: Database = { ...database, file: "shop.db" };
  const start = 'import sqlite3\nimport pandas as pd\nconnection = sqlite3.connect("shop.db")\n';
  let pandas: PythonRunner;
  beforeAll(async () => {
    pandas = await loadPython(["pandas"]);
  }, 120_000);

  function runPython(code: string) {
    let output = "";
    const result = pandas.run(start + code, (text) => (output += text), files, shop);
    return { output, ...result };
  }

  test("is read with pandas", () => {
    const code = 'print(pd.read_sql("SELECT name, city FROM customers WHERE customer_id = 2", connection))';
    expect(runPython(code)).toEqual({ output: "   name  city\n0  Luis  None\n", error: null, notices: [] });
  });

  test("is the only file, and has the original rows in every run", () => {
    const count = 'print(connection.execute("SELECT COUNT(*) FROM customers").fetchone()[0])';
    expect(runPython('connection.execute("DELETE FROM customers")\nconnection.commit()').error).toBeNull();
    expect(runPython(count).output).toBe("3\n");
    expect(runPython("import os\nprint(os.listdir())").output).toBe("['shop.db']\n");
  });

  test("a query error keeps the line of the Python code and the message of the database", () => {
    const { error } = runPython('pd.read_sql("SELECT nme FROM customers", connection)');
    expect(error).toEqual({ type: "DatabaseError", message: "no such column: nme", line: 4, library: "pandas", sql: true });
    expect(runPython('connection.execute("SELEC 1")').error).toMatchObject({ message: 'near "SELEC": syntax error', line: 4, sql: true });
  });

  test.each(mistakes.filter(([kind]) => !["sqlReadOnly", "sqlMissing", "sqlOneQuery"].includes(kind)))(
    "a %s mistake has the same explanation through pandas: %s",
    (kind, query) => {
      // In Python, SQLite keeps accepting text in double quotes.
      if (query.includes('"')) return;
      const { error } = runPython(`pd.read_sql("""${query}""", connection)`);
      expect(explainError(error!, ui.en)).toBe(ui.en.errors[kind]);
    },
  );

  test("checks run the code with other rows", () => {
    const code = `${start}names = list(pd.read_sql("SELECT name FROM customers", connection)["name"])`;
    const checks = `
def reads(result):
    other = result.rerun_with_files({"customers.csv": "customer_id,name,city\\n1,Mia,Lima\\n"})
    return other.variables["names"] == ["Mia"] and result.variables["names"] == ["Ana", "Luis", "Eva"]
`;
    expect(pandas.check(code, checks, () => {}, files, shop).checks).toMatchObject([{ passed: true }]);
  });
});
