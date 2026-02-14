import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // This makes `/login` and similar work when navigating
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  // Directory for your E2E tests
  testDir: './main-app/tests/e2e',
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: {
    command: 'npx nx serve main-app', // Adjust if your dev server is different
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  }
});
