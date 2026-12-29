import { expect, test } from "vitest";
import { site } from "../../src/config/site";

test("site settings provide a title and description", () => {
  expect(site.title.trim()).not.toBe("");
  expect(site.description.trim()).not.toBe("");
});
