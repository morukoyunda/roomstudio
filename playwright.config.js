const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  forbidOnly: true,
  retries: 0,
  // Avoid simultaneous software WebGL contexts starving mobile rotation tests.
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }], ['json', { outputFile: 'test-results/results.json' }]],
  use: {
    viewport: { width: 375, height: 667 },
    isMobile: true,
    hasTouch: true,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    actionTimeout: 6000,
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium',
      launchOptions: { executablePath: process.env.CHROMIUM_PATH } } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
});
