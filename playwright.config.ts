import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://localhost:4321/";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  // Tests run against the production build. An existing server is never reused,
  // so a different app on the same port cannot be tested by mistake.
  // `--ignore-lock` keeps the server in the foreground. Without it, Astro moves the
  // server to the background when a coding agent runs the tests, and Playwright stops.
  webServer: {
    command: "npm run build && npm run preview -- --port 4321 --ignore-lock",
    url: baseURL,
    reuseExistingServer: false,
  },
});
