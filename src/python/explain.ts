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
  const kind = Object.hasOwn(kinds, error.type) ? kinds[error.type] : undefined;
  return kind && text.errors[kind];
}
