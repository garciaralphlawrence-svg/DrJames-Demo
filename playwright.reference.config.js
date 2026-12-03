// Playwright config. Chromium runs use the installed Microsoft Edge channel; WebKit uses Playwright's build.
import { defineConfig, devices } from '@playwright/test';
const PORT = 4173; // never 8765
export default defineConfig({
  testDir: './tests',
  testMatch: /.*\.spec\.js/,
  timeout: 90_000,
  fullyParallel: true,
  workers: 3,
  reporter: [['list']],
  use: { baseURL: `http://127.0.0.1:${PORT}/`, trace: 'off' },
  webServer: { command: `node scripts/serve.mjs ${PORT}`, url: `http://127.0.0.1:${PORT}/`, reuseExistingServer: false, timeout: 20_000 },
  projects: [
    { name: 'chromium-1440', use: { channel: 'msedge', viewport: { width: 1440, height: 900 } } },
    { name: 'chromium-360', use: { channel: 'msedge', viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
    { name: 'webkit-iphone13', use: { ...devices['iPhone 13'] } },
  ],
});
