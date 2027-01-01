// Real-browser tests of the built site (issue 51): npm run build && npm run test:e2e
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 180_000,
  retries: process.env.CI ? 1 : 0,
  // a test that passes on its retry is let through and listed in CI's job summary, so one flake doesn't block every
  // merge (docs/research/engineering-notes.md); a test that fails twice still fails the run
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: "http://localhost:4173", trace: "retain-on-failure", acceptDownloads: true },
  webServer: { command: "node scripts/serve-out.mjs 4173", port: 4173, reuseExistingServer: !process.env.CI },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
});
