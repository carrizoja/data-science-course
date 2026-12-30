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

/** Plain explanation of a Python error, if there is one for its type. */
export function explainError(error: PythonError, text: Dictionary): string | undefined {
  // Python uses TypeError both for values of the wrong type and for a wrong number of arguments.
  const wrongCall = error.type === "TypeError" && /\bpositional arguments?\b/.test(error.message);
  const kind = wrongCall ? "arguments" : Object.hasOwn(kinds, error.type) ? kinds[error.type] : undefined;
  return kind && text.errors[kind];
}
