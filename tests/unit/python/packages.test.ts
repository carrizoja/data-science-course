import { beforeAll, describe, expect, test } from "vitest";
import { ui } from "../../../src/i18n";
import { explainError } from "../../../src/python/explain";
import type { PythonRunner } from "../../../src/python/runtime";
import { loadPython } from "./load";

let python: PythonRunner;
beforeAll(async () => {
  python = await loadPython(["pandas"]);
}, 120_000);

const files = { "sales.csv": "product,units,price\ncoffee,3,2.5\ntea,,1.5\njuice,4,3.0\n" };
const start = 'import numpy as np\nimport pandas as pd\ndf = pd.read_csv("sales.csv")\n';

function run(code: string) {
  let output = "";
  const result = python.run(start + code, (text) => (output += text), files);
  return { output, ...result };
}
const check = (code: string, checks: string) => python.check(start + code, checks, () => {}, files);

test("a data file is read as a table", () => {
  expect(run("print(df)")).toEqual({
    output:
      "  product  units  price\n0  coffee    3.0    2.5\n1     tea    NaN    1.5\n2   juice    4.0    3.0\n",
    error: null,
    notices: [],
  });
});

test("without its package, an exercise cannot import it", async () => {
  const plain = await loadPython();
  expect(plain.run("import numpy", () => {}).error).toMatchObject({ type: "ModuleNotFoundError", line: 1 });
}, 60_000);

test("a package that cannot be loaded is reported", async () => {
  const plain = await loadPython();
  await expect(plain.load(["missing" as "numpy"])).rejects.toThrow();
}, 60_000);

describe("checks", () => {
  test("a NumPy true or false is an answer", () => {
    const checks = `
def right(result):
    return result.variables["total"] == 7

def wrong(result):
    return result.variables["total"] == 8
`;
    expect(check('total = df["units"].sum()', checks).checks).toEqual([
      { id: "right", passed: true, problem: null },
      { id: "wrong", passed: false, problem: null },
    ]);
  });

  test("a whole column of answers is a mistake in the check", () => {
    const checks = 'def column(result):\n    return result.variables["df"]["price"] > 0';
    expect(check("", checks).checks).toMatchObject([{ passed: false, problem: { type: "check-error" } }]);
  });
});

test("display settings do not carry over to the next run or to a rerun", () => {
  const show = "print(pd.options.display.max_rows, np.get_printoptions()['precision'], np.array([1 / 3]))";
  const { output } = run(show);
  expect(output).toBe("60 8 [0.33333333]\n");
  run("pd.options.display.max_rows = 2\nnp.set_printoptions(precision=1)");
  expect(run(show).output).toBe(output);

  const checks = `
def same_twice(result):
    return result.output == result.rerun_with_files({}).output
`;
  expect(check(`${show}\npd.options.display.max_rows = 2\nnp.set_printoptions(precision=1)`, checks).checks).toMatchObject([
    { passed: true },
  ]);
});

describe("changes that pandas ignores", () => {
  const ignored = (line: number) => [{ type: "ignored-change", line }];

  test.each([
    ["a filtered copy", 'df[df["units"] > 3]["price"] = 0', ignored(4)],
    ["one value of a column", 'df["price"][0] = 9', ignored(4)],
    ["a column filled in place", 'df["units"].fillna(0, inplace=True)', ignored(4)],
    ["inside a function", 'def change():\n    df["price"][0] = 9\nchange()', ignored(5)],
    ["the same line many times", 'for i in range(3):\n    df["price"][i] = 9', ignored(5)],
  ])("%s gives one notice with its line", (_, code, notices) => {
    expect(run(`${code}\nprint(df["price"].sum(), df["units"].sum())`)).toEqual({
      output: "7.0 7.0\n",
      error: null,
      notices,
    });
  });

  test("a check also reports them, and only the result decides whether it passes", () => {
    const checks = "def always(result):\n    return True";
    expect(check('df["price"][0] = 9', checks)).toEqual({
      error: null,
      notices: ignored(4),
      checks: [{ id: "always", passed: true, problem: null }],
    });
  });

  test("a notice is kept when the code fails later", () => {
    expect(run('df["price"][0] = 9\n1 / 0')).toMatchObject({ error: { line: 5 }, notices: ignored(4) });
  });

  test("correct changes and other warnings give no notice", () => {
    expect(run('df.loc[df["units"] > 3, "price"] = 0\nprint(df["price"].sum())')).toMatchObject({
      output: "4.0\n",
      notices: [],
    });
    for (const filter of ["", 'warnings.simplefilter("always")\n']) {
      const code = `import warnings\n${filter}warnings.warn("x")\nnp.array([1]) / 0`;
      expect(run(code)).toMatchObject({ error: null, notices: [] });
    }
  });
});

test.each([
  ["column", 'df["unit"]'],
  ["column", 'df[["product", "unit"]]'],
  ["column", 'df.sort_values("unit")'],
  ["column", 'df.groupby("shop")'],
  ["column", 'df.loc[df["units"] > 3, "cost"]'],
  ["column", "df.unit"],
  ["condition", 'df[df["units"] > 3 and df["price"] > 1]'],
  ["condition", 'df[df["units"] > 3 or df["price"] > 1]'],
  ["condition", 'df[not df["units"] > 3]'],
  ["condition", 'if df["units"] > 3:\n    print(1)'],
  ["condition", "a = np.array([1, 2])\na[a > 1 and a < 3]"],
  ["condition", 'df[df["units"] > 3 & df["price"] > 1]'],
  ["condition", 'df[df["units"] > 3 | df["price"] > 1]'],
  ["condition", 'c = pd.DataFrame({"a": [1, 2], "b": [3, 4]})\nc[c["a"] > 1 & c["b"] > 3]'],
  ["condition", 'df[df["product"] == "tea" | df["product"] == "juice"]'],
  ["condition", 'df[df["product"] == "tea" & df["product"] == "juice"]'],
  ["condition", "a = np.array([1.5, 2.5])\na[a > 1 & a < 2]"],
  ["condition", "a = np.array([1.5, 2.5])\na[a > 1 | a < 2]"],
  ["length", 'df["shop"] = [1, 2]'],
  ["length", "np.array([1, 2]) + np.array([1, 2, 3])"],
  ["columnType", 'df["product"].mean()'],
  ["columnType", "df.mean()"],
  ["columnType", 'df["product"] / 2'],
  ["columnType", 'df["product"] - 1'],
  ["columnType", 'df["product"] ** 2'],
  ["columnType", 'np.array(["a", "b"]).mean()'],
  ["columnType", 'np.array(["a", "b"]) * 2'],
  // Mistakes that are not about tables keep their own explanations.
  ["key", '{"units": 1}["Units"]'],
  ["file", 'pd.read_csv("sale.csv")'],
  ["attribute", 'df["units"].avg()'],
  ["attribute", "pd.read_cvs"],
  ["type", '"a" + 1'],
  ["type", '3 & "a"'],
  ["module", "from pandas import read_cvs"],
] as const)("a real %s mistake is explained in both languages: %s", (kind, code) => {
  const { error } = run(code);
  expect(error).not.toBeNull();
  for (const text of [ui.en, ui.es]) {
    expect(text.errors[kind]).toBeTruthy();
    expect([error!.type, error!.message, explainError(error!, text)]).toEqual([error!.type, error!.message, text.errors[kind]]);
  }
});
