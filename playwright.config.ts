import { defineConfig } from '@playwright/test';

const INDIRIZZO = 'http://localhost:4173/math-rank/';
const suGitHub = !!process.env.CI;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: suGitHub,
  use: {
    baseURL: INDIRIZZO,
    // In locale si usa il Firefox installato nel computer; su GitHub il Chromium di Playwright.
    ...(suGitHub ? { browserName: 'chromium' } : { browserName: 'firefox', channel: 'moz-firefox' }),
    trace: 'retain-on-failure',
    // Un clic senza effetto deve fallire subito, non confondersi con un test lento.
    actionTimeout: 5_000,
  },
  projects: [
    { name: 'computer', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'telefono', use: { viewport: { width: 360, height: 740 }, hasTouch: true } },
  ],
  webServer: { command: 'npm run preview', url: INDIRIZZO, reuseExistingServer: !suGitHub },
});
