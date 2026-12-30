import { loadPyodide, type PyodideInterface } from "pyodide";
import { beforeAll, describe, expect, test, vi } from "vitest";
import { createRunner, type PythonRunner } from "../../../src/python/runtime";

let pyodide: PyodideInterface;
let python: PythonRunner;
beforeAll(async () => {
  pyodide = await loadPyodide();
  python = createRunner(pyodide);
}, 60_000);

function check(code: string, checks: string) {
  let output = "";
  const result = python.check(code, checks, (text) => (output += text));
  return { ...result, output };
}
const passed = (code: string, checks: string) => check(code, checks).checks.map((report) => report.passed);

const grade = `score = 80
if score >= 60:
    print("Pass")
else:
    print("Fail")`;
const gradeChecks = `
def says_pass(result):
    return result.rerun(score=60).output == "Pass\\n"

def says_fail(result):
    return result.rerun(score=59).output == "Fail\\n"
`;

test("checks run in file order and are named after their functions", () => {
  const checks = `
import math

def _helper(result):
    return result.output.strip()

def prints_hello(result):
    return _helper(result) == "Hello"

def also_prints_bye(result):
    return "Bye" in result.output
`;
  expect(check('print("Hello")', checks)).toEqual({
    error: null,
    notices: [],
    output: "Hello\n",
    checks: [
      { id: "prints-hello", passed: true, problem: null },
      { id: "also-prints-bye", passed: false, problem: null },
    ],
  });
});

test("checks see the student's variables and nothing else", () => {
  const checks = `
def only_age(result):
    return dict(result.variables) == {"age": 5}
`;
  expect(passed("age = 5", checks)).toEqual([true]);
});

test("rerun changes starting values, so fixed answers fail", () => {
  expect(passed(grade, gradeChecks)).toEqual([true, true]);
  expect(passed('score = 80\nprint("Pass")', gradeChecks)).toEqual([true, false]);
});

test("rerun output is not shown to the student", () => {
  expect(check(grade, gradeChecks).output).toBe("Pass\n");
});

test("rerun replaces only the first assignment and accepts lists", () => {
  const code = "numbers: list = [1, 2]\ntotal = 0\nfor n in numbers:\n    total = total + n";
  const checks = `
def adds(result):
    again = result.rerun(numbers=[5, 5, 5], total=100)
    return again.variables["total"] == 115 and result.variables["total"] == 3

def leaves_no_trace(result):
    return set(result.rerun(numbers=[1]).variables) == {"numbers", "total", "n"}
`;
  expect(passed(code, checks)).toEqual([true, true]);
});

test("a variable the check needs is reported when it is missing", () => {
  const missing = { passed: false, problem: { type: "missing-variable", name: "score" } };
  expect(check('print("Pass")', gradeChecks).checks).toMatchObject([missing, missing]);
  // An assignment inside a block does not set a starting value.
  expect(check("if True:\n    score = 1", gradeChecks).checks).toMatchObject([missing, missing]);
  const reads = `def is_five(result):\n    return result.variables["score"] == 5`;
  expect(check("points = 5", reads).checks).toMatchObject([missing]);
});

test("rerun accepts starting values that are set together", () => {
  const code = "a, (b, *rest) = 1, (2, 3)\nx = y = 1\nprint(a + b, x + y)";
  const checks = `
def adds(result):
    return result.rerun(a=10, x=5).output == "12 6\\n" and result.rerun(rest=[9]).variables["rest"] == [9]
`;
  expect(passed(code, checks)).toEqual([true]);
});

test("code that fails is explained and nothing is checked", () => {
  expect(check("print(1)\nprint(x)", gradeChecks)).toMatchObject({
    output: "1\n",
    error: { type: "NameError", line: 2 },
    checks: [],
  });
});

test("code that fails only with other values does not pass", () => {
  const code = "people = 2\nprint(10 / people)";
  const checks = `
def handles_zero(result):
    return result.rerun(people=0).output == "Nobody\\n"

def error_is_visible(result):
    return result.error is None and result.rerun(people=0).error["type"] == "ZeroDivisionError"
`;
  expect(passed(code, checks)).toEqual([false, true]);
});

test("tree lets a check require a technique", () => {
  const checks = `
import ast

def uses_for(result):
    return any(isinstance(node, ast.For) for node in ast.walk(result.tree))
`;
  expect(passed("for i in [1]:\n    print(i)", checks)).toEqual([true]);
  expect(passed("print(1)", checks)).toEqual([false]);
});

test("a check that breaks or returns something else does not pass", () => {
  const checks = `
def is_large(result):
    return result.variables["total"] > 5

def returns_text(result):
    return result.output
`;
  expect(check('total = "9"\nprint(total)', checks).checks).toMatchObject([
    { passed: false, problem: { type: "check-error", name: expect.stringContaining("TypeError") } },
    { passed: false, problem: { type: "check-error" } },
  ]);
});

test("a checks file without checks is an error, not a pass", () => {
  expect(() => check("x = 1", "import math")).toThrow(/no checks/);
});

describe("errors in the student's code during a check", () => {
  const average = "def average(values):\n    return sum(values) / len(values)";

  test("a function that fails shows its error and line, and other checks still report", () => {
    const checks = `
def handles_empty(result):
    return result.variables["average"]([]) == 0

def calculates(result):
    return result.variables["average"]([2, 4]) == 3
`;
    expect(check(average, checks).checks).toEqual([
      {
        id: "handles-empty",
        passed: false,
        problem: {
          type: "student-error",
          error: { type: "ZeroDivisionError", message: "division by zero", line: 2 },
        },
      },
      { id: "calculates", passed: true, problem: null },
    ]);
  });

  test.each([
    ["asks for input", "def ask():\n    return input()"],
    ["hides the input error", "def ask():\n    try:\n        return input()\n    except:\n        return 0"],
  ])("a function that %s is explained, and Python keeps working", (_, code) => {
    const checks = `def answers(result):\n    return result.variables["ask"]() == 1`;
    expect(check(code, checks).checks).toMatchObject([
      { passed: false, problem: { type: "student-error", error: { type: "InputNotSupported" } } },
    ]);
    expect(check("x = 1", "def ok(result):\n    return True").checks).toMatchObject([{ passed: true, problem: null }]);
  });

  test("a function that ends the program does not stop the checks", () => {
    const checks = `def ends(result):\n    return result.variables["leave"]() is None\n\ndef after(result):\n    return True`;
    expect(check("def leave():\n    exit()", checks).checks).toMatchObject([
      { passed: false, problem: { type: "student-error", error: { type: "SystemExit", line: 2 } } },
      { passed: true },
    ]);
  });

  test("a rerun that fails shows its error instead of a missing variable", () => {
    const code = "people = 2\nshare = 10 / people";
    const checks = `
def shares(result):
    return result.rerun(people=0).variables["share"] == 0

def says_nothing(result):
    return result.rerun(people=0).output == "Nobody"

def expects_error(result):
    return result.rerun(people=0).error is not None

def unrelated(result):
    return False
`;
    const failed = { passed: false, problem: { type: "student-error", error: { type: "ZeroDivisionError", line: 2 } } };
    expect(check(code, checks).checks).toMatchObject([
      failed,
      failed,
      { passed: true, problem: null },
      { passed: false, problem: null },
    ]);
  });

  test("a wrong number of parameters has no line in the student's code, so the message explains it", () => {
    const checks = `def calculates(result):\n    return result.variables["average"]([1], 2) == 3`;
    expect(check(average, checks).checks).toMatchObject([
      { passed: false, problem: { type: "check-error", name: expect.stringContaining("average()") } },
    ]);
  });

  test("text printed by a function during a check is not shown", () => {
    const leaked = vi.fn();
    pyodide.setStdout({ batched: leaked });
    const checks = `def doubles(result):\n    return result.variables["double"](2) == 4`;
    const result = check('def double(n):\n    print("inside")\n    return n * 2\nprint("start")', checks);
    expect(result).toMatchObject({ output: "start\n", checks: [{ passed: true }] });
    pyodide.setStdout();
    expect(leaked).not.toHaveBeenCalled();
  });
});
