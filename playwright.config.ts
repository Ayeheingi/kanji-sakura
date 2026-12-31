import { defineConfig } from "@playwright/test";
import { checkTestBuild, noRealFirebase } from "./e2e/guard";

checkTestBuild(".next");

// Run with `npm run test:e2e` after `npm run build:test`: the build then talks
// to the Firebase emulator and never to the real accounts.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  timeout: 45_000,
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL: "http://127.0.0.1:3100",
    locale: "en-US",
    launchOptions: {
      executablePath: process.env.CHROMIUM_PATH || undefined,
      args: [noRealFirebase],
    },
  },
  webServer: {
    command: "npx next start -p 3100",
    url: "http://127.0.0.1:3100/version.json",
    reuseExistingServer: false,
  },
});
