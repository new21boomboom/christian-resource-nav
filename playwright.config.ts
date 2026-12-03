import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3127",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "powershell -NoProfile -ExecutionPolicy Bypass -File scripts/start-e2e.ps1",
    url: "http://127.0.0.1:3127/api/v1/settings",
    timeout: 120_000,
    reuseExistingServer: false,
  },
});
