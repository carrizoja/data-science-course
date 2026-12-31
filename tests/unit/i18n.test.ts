import { expect, test } from "vitest";
import { localePath, pick, switchLocale, ui } from "../../src/i18n";

test("English paths have no prefix and Spanish paths start with /es/", () => {
  expect(localePath("en", "/course/")).toBe("/course/");
  expect(localePath("es", "/course/")).toBe("/es/course/");
  expect(localePath("en", "/")).toBe("/");
  expect(localePath("es", "/")).toBe("/es/");
});

test("switching language keeps the page", () => {
  expect(switchLocale("/learn/basics/one/", "es")).toBe("/es/learn/basics/one/");
  expect(switchLocale("/es/learn/basics/one/", "en")).toBe("/learn/basics/one/");
  expect(switchLocale("/es/", "en")).toBe("/");
  expect(switchLocale("/es/course/", "es")).toBe("/es/course/");
  expect(switchLocale("/essays/", "en")).toBe("/essays/");
});

test("content text falls back to English when Spanish is missing", () => {
  expect(pick({ en: "Hello", es: "Hola" }, "es")).toBe("Hola");
  expect(pick({ en: "Hello" }, "es")).toBe("Hello");
  expect(pick({ en: "Hello", es: "Hola" }, "en")).toBe("Hello");
});

test("no interface text is empty", () => {
  for (const dictionary of Object.values(ui)) {
    const { errors, query, ...rest } = dictionary;
    for (const [key, value] of Object.entries({ ...rest, ...errors, ...query })) {
      const text = typeof value === "function" ? (value as (...args: number[]) => string)(5, 5) : value;
      expect(text.trim(), key).not.toBe("");
    }
  }
});
