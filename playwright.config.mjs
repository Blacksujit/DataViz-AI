// Real-browser tests of the built site (issue 51): npm run build && npm run test:e2e
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 180_000,
  retries: process.env.CI ? 1 : 0,
  // a test that only passes on its retry (a page error the first time, say) fails the run
  failOnFlakyTests: Boolean(process.env.CI),
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: "http://localhost:4173", trace: "retain-on-failure", acceptDownloads: true },
  webServer: { command: "node scripts/serve-out.mjs 4173", port: 4173, reuseExistingServer: !process.env.CI },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
});
