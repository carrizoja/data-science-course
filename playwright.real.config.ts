import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://localhost:4322/";

export default defineConfig({
  testDir: "tests/e2e-real",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  // Builds the real course into its own folder and serves the static files with a plain HTTP server.
  webServer: {
    command: "npm run build -- --outDir dist-real && node scripts/serve-static.mjs dist-real 4322",
    env: { SITE_URL: "https://example.test" },
    url: baseURL,
    reuseExistingServer: false,
  },
});
