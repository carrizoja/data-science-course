import { defineConfig, devices } from "@playwright/test";
import { folder } from "./tests/e2e-base/folder";

const baseURL = `http://localhost:4323${folder}/`;

export default defineConfig({
  testDir: "tests/e2e-base",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  // Builds the real course for a site that is not at the top level of its address, as on GitHub Pages.
  // Only that folder is served, so an address that forgets it is not found.
  webServer: {
    command:
      `npm run build -- --outDir dist-base${folder} && node scripts/serve-static.mjs dist-base 4323`,
    env: { SITE_URL: "https://example.test", BASE_PATH: folder },
    url: baseURL,
    reuseExistingServer: false,
  },
});
