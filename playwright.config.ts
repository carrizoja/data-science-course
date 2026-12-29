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
  // Tests run against a production build of the small course in tests/fixtures/content, served as plain static files.
  // An existing server is never reused, so a different app on the same port cannot be tested by mistake.
  webServer: {
    command:
      "npm run build -- --outDir dist-fixtures && node scripts/serve-static.mjs dist-fixtures 4321",
    env: { CONTENT_ROOT: "tests/fixtures/content", SITE_URL: "https://example.test" },
    url: baseURL,
    reuseExistingServer: false,
  },
});
