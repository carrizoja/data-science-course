import type { Dictionary } from "../i18n";
import type { PythonError } from "./runtime";

const kinds: Record<string, keyof Dictionary["errors"]> = {
  SyntaxError: "syntax",
  IndentationError: "indentation",
  TabError: "indentation",
  NameError: "name",
  UnboundLocalError: "name",
  TypeError: "type",
  ValueError: "value",
  IndexError: "index",
  ZeroDivisionError: "division",
  KeyError: "key",
  FileNotFoundError: "file",
  AttributeError: "attribute",
  ModuleNotFoundError: "module",
  ImportError: "module",
  InputNotSupported: "input",
};

/** Mistakes with arrays and tables, which Python reports with general error types. */
const tableMistakes: [type: string, message: RegExp, kind: keyof Dictionary["errors"]][] = [
  // Without parentheses around conditions, the error depends on the types of the columns.
  ["ValueError", /^The truth value of an? .+ is ambiguous/, "condition"],
  ["TypeError", /^Cannot perform 'r?(and|or)_'|^ufunc 'bitwise_(and|or)'/, "condition"],
  ["ValueError", /could not be broadcast together|^Length of values/, "length"],
  ["TypeError", /^Cannot perform reduction|not supported for dtype|resolved dtypes are not compatible|^ufunc |multiply ufunc/, "columnType"],
  ["AttributeError", /^'DataFrame' object has no attribute/, "column"],
];

/** Mistakes in a query, by the message of the database. */
const queryMistakes: [message: RegExp, kind: keyof Dictionary["errors"]][] = [
  [/^no such table/, "sqlTable"],
  [/^no such column/, "sqlColumn"],
  [/^no such function/, "sqlFunction"],
  [/^ambiguous column name/, "sqlAmbiguous"],
  [/^near .*: syntax error$/s, "sqlSyntax"],
  [/^incomplete input/, "sqlUnfinished"],
  [/^unrecognized token/, "sqlQuote"],
  [/^misuse of aggregate/, "sqlSummary"],
  [/^not authorized/, "sqlReadOnly"],
  [/^You can only execute one statement/, "sqlOneQuery"],
];

/** Plain explanation of a Python or database error, if there is one for it. */
export function explainError(error: PythonError, text: Dictionary): string | undefined {
  if (error.type === "NoQuery") return text.errors.sqlMissing;
  if (error.sql) {
    const kind = queryMistakes.find(([message]) => message.test(error.message))?.[1];
    return kind && text.errors[kind];
  }
  if (error.type === "KeyError" && error.library === "pandas") return text.errors.column;
  const mistake = tableMistakes.find(([type, message]) => type === error.type && message.test(error.message));
  if (mistake) return text.errors[mistake[2]];

  if (error.library && /^unsupported operand type/.test(error.message)) {
    return / for [&|]:/.test(error.message) ? text.errors.condition : text.errors.columnType;
  }

  // Python uses TypeError both for values of the wrong type and for a wrong number of arguments.
  const wrongCall = error.type === "TypeError" && /\bpositional arguments?\b/.test(error.message);
  const kind = wrongCall ? "arguments" : Object.hasOwn(kinds, error.type) ? kinds[error.type] : undefined;
  return kind && text.errors[kind];
}
