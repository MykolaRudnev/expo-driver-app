import { defineConfig, devices } from '@playwright/test';

// Main flow against the Expo web build. Native gestures and haptics are checked by hand on Android.
export default defineConfig({
  testDir: './e2e',
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    ...devices['Desktop Chrome'],
    // shortcut: uses the installed Google Chrome so no browser download is needed; on CI run
    // `npx playwright install chromium` and drop `channel`.
    channel: 'chrome',
    viewport: { width: 412, height: 915 },
    colorScheme: 'light',
    reducedMotion: 'no-preference',
    baseURL: 'http://localhost:8090',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'CI=1 npx expo start --web --port 8090',
    url: 'http://localhost:8090',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
