import { defineConfig, devices } from "@playwright/test";

// Usa su propia base (data/e2e.db) y su propio puerto: nunca toca tus datos locales.
export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  timeout: 15_000,
  forbidOnly: !!process.env.CI,
  use: { baseURL: "http://localhost:3100", locale: "es-MX", trace: "retain-on-failure", ...devices["Desktop Chrome"] },
  webServer: {
    command: "npm run db:seed -- --reset && npm run build && npm run start -- -p 3100",
    url: "http://localhost:3100",
    timeout: 180_000,
    env: { DATABASE_PATH: "./data/e2e.db" },
  },
});
