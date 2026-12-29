import { loadPyodide } from "pyodide";
import { beforeAll, describe, expect, test } from "vitest";
import { createRunner, type PythonRunner } from "../../../src/python/runtime";

let python: PythonRunner;
beforeAll(async () => {
  python = createRunner(await loadPyodide());
}, 60_000);

function run(code: string) {
  const chunks: string[] = [];
  let cut = false;
  const { error } = python.run(code, (text, isCut) => {
    chunks.push(text);
    cut = isCut;
  });
  return { output: chunks.join(""), chunks, cut, error };
}

describe("running code", () => {
  test("printed text arrives in order, one line at a time", () => {
    const { chunks, error } = run('print("Hello")\nprint("ñ", 2)');
    expect(chunks).toEqual(["Hello\n", "ñ 2\n"]);
    expect(error).toBeNull();
  });

  test("text without a line break is not lost", () => {
    expect(run('print("a", end="")').output).toBe("a");
    expect(run('print("a", end="", flush=True)\nprint("b")').chunks).toEqual(["a", "b\n"]);
  });

  test("code that prints nothing finishes without output", () => {
    expect(run("x = 1")).toEqual({ output: "", chunks: [], cut: false, error: null });
  });

  test("each run starts without earlier variables", () => {
    run("age = 5");
    expect(run("print(age)").error).toMatchObject({ type: "NameError", line: 1 });
  });

  test("code behaves like a program: __name__ is __main__ and exit() ends it", () => {
    expect(run('print(__name__)\nraise SystemExit\nprint("no")')).toMatchObject({ output: "__main__\n", error: null });
  });

  test("Python warnings are not mixed into the output", () => {
    expect(run('print("a" is "a")').output).toBe("True\n");
  });
});

describe("output limit", () => {
  test("output of exactly 10,000 characters is complete", () => {
    const { output, cut } = run('print("a" * 9999)');
    expect(output).toHaveLength(10_000);
    expect(cut).toBe(false);
  });

  test("longer output stops at the limit, and code still finishes", () => {
    const { output, chunks, cut, error } = run('for i in range(200000):\n    print("ab")\nprint(undefined)');
    expect(output).toHaveLength(10_000);
    expect(cut).toBe(true);
    expect(chunks.length).toBeLessThan(5_000);
    expect(error?.type).toBe("NameError");
  });

  test("one very long line is cut without waiting for its end", () => {
    const { output, cut } = run('while True:\n    print("abc", end="")\n    n = globals().get("n", 0) + 1\n    if n > 9000: break');
    expect(output).toHaveLength(10_000);
    expect(cut).toBe(true);
  });
});

describe("errors", () => {
  test.each([
    ["SyntaxError", "x = 1\nif x > 0\n    print(x)", 2, "expected ':'"],
    ["IndentationError", "if True:\nprint(1)", 2, "expected an indented block"],
    ["NameError", 'name = "Ana"\nprint(nme)', 2, "Did you mean: 'name'?"],
    ["TypeError", '\n\n"a" + 1', 3, "can only concatenate str"],
    ["ValueError", 'int("x")', 1, "invalid literal for int()"],
    ["IndexError", "x = [1]\nx[1]", 2, "list index out of range"],
    ["ZeroDivisionError", "1 / 0", 1, "division by zero"],
  ])("%s reports the message and the line", (type, code, line, message) => {
    const { error } = run(code);
    expect(error).toMatchObject({ type, line });
    expect(error!.message).toContain(message);
    expect(error!.message).not.toContain(type);
  });

  test("text printed before an error is kept", () => {
    const { output, error } = run('print("before", end="")\nprint(x)');
    expect(output).toBe("before");
    expect(error).toMatchObject({ type: "NameError", line: 2 });
  });

  test("an error inside a library points to the student's line", () => {
    expect(run('import json\n\njson.loads("{")').error).toMatchObject({ type: "JSONDecodeError", line: 3 });
  });

  test("endless recursion is an ordinary error, and Python still works after it", () => {
    expect(run("def f():\n    return f()\nf()").error).toMatchObject({ type: "RecursionError", line: 2 });
    expect(run("print(1)").output).toBe("1\n");
  });

  test("a huge error message is shortened", () => {
    expect(run('raise ValueError("a" * 1000000)').error!.message.length).toBeLessThanOrEqual(1_001);
  });

  test("input() ends the run with its own error, even inside try", () => {
    const { output, error } = run('try:\n    name = input("Name? ")\nexcept Exception:\n    print("caught")');
    expect(output).toBe("");
    expect(error).toMatchObject({ type: "InputNotSupported", line: 2 });
  });

  test("input() is reported even when a bare except hides it", () => {
    const { error } = run('try:\n    name = input()\nexcept:\n    pass\nprint(name)');
    expect(error).toMatchObject({ type: "InputNotSupported", line: 2 });
    expect(run("print(1)").error).toBeNull();
  });
});
