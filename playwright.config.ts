import { defineConfig, devices } from "@playwright/test";

const PORT = 3010;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    locale: "pt-BR",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // `pnpm start` leaves next-server outside Playwright's process group, so the runner never exits.
    command: process.env.CI ? `exec ./node_modules/.bin/next start -p ${PORT}` : "pnpm dev",
    url: `http://localhost:${PORT}/api/auth/ok`,
    reuseExistingServer: !process.env.CI,
    env: { DISABLE_RATE_LIMIT: "1" },
    timeout: 180_000,
  },
});
