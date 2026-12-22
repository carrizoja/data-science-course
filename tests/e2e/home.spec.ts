import { expect, test } from "@playwright/test";
import { site } from "../../src/config/site";

test("home page loads with styles and no errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto("/");

  await expect(page).toHaveTitle(site.title);
  const heading = page.getByRole("heading", { level: 1, name: site.title });
  await expect(heading).toBeVisible();
  await expect(heading).toHaveCSS("font-weight", "700");
  await expect(page.getByRole("main")).toHaveCSS("padding-top", "24px");
  expect(errors).toEqual([]);
});
