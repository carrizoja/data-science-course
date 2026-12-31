import { expect, test } from "vitest";
import { columnTypes, parseTables } from "../../../src/course/tables";

const customers = "customer_id,name,city\n1,Ana,Lima\n2,Luis,\n";

test("each file is a table with the name of the file", () => {
  expect(parseTables({ "customers.csv": customers, "orders.csv": "total\n5\n" })).toEqual([
    {
      name: "customers",
      columns: [
        { name: "customer_id", type: "INTEGER" },
        { name: "name", type: "TEXT" },
        { name: "city", type: "TEXT" },
      ],
      rows: [
        ["1", "Ana", "Lima"],
        ["2", "Luis", null],
      ],
    },
    { name: "orders", columns: [{ name: "total", type: "INTEGER" }], rows: [["5"]] },
  ]);
});

test.each([
  ["whole numbers", ["1", "-20", "0"], "INTEGER"],
  ["decimals", ["1.5", "-0.25"], "REAL"],
  ["whole numbers and decimals", ["1", "2.5"], "REAL"],
  ["text", ["a", "b"], "TEXT"],
  ["numbers and text", ["1", "b"], "TEXT"],
  ["codes that start with zero", ["007", "012"], "TEXT"],
  ["missing values, which do not count", ["", "3"], "INTEGER"],
  ["only missing values", ["", ""], "TEXT"],
])("the type of a column with %s", (_, values, type) => {
  const [table] = parseTables({ "a.csv": `id,x\n${values.map((value) => `1,${value}`).join("\n")}\n` });
  expect(table!.columns[1]).toEqual({ name: "x", type });
});

test("a decimal column shows decimals in every row, as a query result does", () => {
  expect(parseTables({ "a.csv": "x,y\n3,1\n2.5,1\n,1\n" })[0]!.rows).toEqual([["3.0", "1"], ["2.5", "1"], [null, "1"]]);
});

test("the types are listed by table for the runner", () => {
  expect(columnTypes(parseTables({ "customers.csv": customers }))).toEqual({ customers: ["INTEGER", "TEXT", "TEXT"] });
});

test.each([
  ["a table name that is a keyword", { "order.csv": "a\n1\n" }, /order\.csv.*"order"/],
  ["a table name that needs quotes", { "my-orders.csv": "a\n1\n" }, /my-orders/],
  ["a column name that is a keyword", { "a.csv": "id,group\n1,2\n" }, /a\.csv.*"group"/],
  ["a column name that needs quotes", { "a.csv": "id,unit price\n1,2\n" }, /unit price/],
  ["a repeated column", { "a.csv": "id,id\n1,2\n" }, /repeated/],
  ["a row with a wrong number of values", { "a.csv": "id,x\n1,2\n3\n" }, /a\.csv.*line 3/],
  ["quotes in the file", { "a.csv": 'id,x\n1,"a,b"\n' }, /quotes/],
  ["a table without rows", { "a.csv": "id,x\n" }, /no rows/],
  ["a file that is not a table", { "notes.txt": "Hi" }, /notes\.txt/],
  ["no files", {}, /at least one/],
])("%s is rejected", (_, files, message) => {
  expect(() => parseTables(files as Record<string, string>)).toThrow(message);
});
