import fs from "node:fs";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const useLocalChrome = !process.env.CI && process.platform === "win32" && fs.existsSync(chromePath);
const baseUrl = process.env.E2E_BASE_URL || "http://127.0.0.1:3000";
const e2eDbPath = path.resolve(import.meta.dirname, "apps/api/data/e2e-team.sqlite");

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL: baseUrl,
    trace: "off",
    ...(useLocalChrome ? { channel: "chrome" } : {}),
  },
  projects: [
    {
      name: "desktop-1280x800",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 800 },
        ...(useLocalChrome ? { channel: "chrome" } : {}),
      },
    },
  ],
  ...(process.env.E2E_BASE_URL
    ? {}
    : {
        webServer: [
          {
            command: `node apps/api/dist/server.js`,
            url: "http://127.0.0.1:4000/api/health",
            reuseExistingServer: false,
            timeout: 30_000,
            env: {
              ...process.env,
              PORT: "4000",
              HOST: "127.0.0.1",
              DATABASE_PATH: e2eDbPath,
            },
          },
          {
            command: `npm --workspace=@team-web/web run start`,
            url: "http://127.0.0.1:3000",
            reuseExistingServer: false,
            timeout: 60_000,
            env: {
              ...process.env,
              API_INTERNAL_URL: "http://127.0.0.1:4000",
            },
          },
        ],
      }),
});
