import { defineConfig, devices } from '@playwright/test';
import { TestConfig } from './config/test-config.js';

/**
 * Playwright configuration for ecommerce browser automation
 * Supports both desktop and mobile testing with comprehensive error detection
 *
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  // Test directory structure
  testDir: './tests',
  outputDir: './test-results',

  // Global test settings
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 1 : undefined,

  // Reporting configuration
  reporter: [
    [
      'html',
      {
        outputFolder: './reports/html-report',
        open: 'never'
      }
    ],
    [
      'json',
      {
        outputFile: './reports/test-results.json'
      }
    ],
    [
      'junit',
      {
        outputFile: './reports/junit-results.xml'
      }
    ],
    ['list']
  ],

  // Global test configuration
  use: {
    // Base URL for testing (can be overridden per test)
    baseURL: process.env.BASE_URL,

    // Browser settings
    headless: process.env.HEADED !== 'true',

    // Network and timeout settings
    actionTimeout: TestConfig.timeouts.action,
    navigationTimeout: TestConfig.timeouts.navigation,

    // Tracing and debugging
    trace: 'on-first-retry',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',

    // Additional context options
    ignoreHTTPSErrors: true,
    acceptDownloads: false,

    // Locale and timezone
    locale: 'en-US',
    timezoneId: 'America/New_York'
  },

  // Project configurations for different test scenarios
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: TestConfig.viewports.desktop,
        userAgent:
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    },
    {
      name: 'mobile',
      use: {
        ...devices['iPhone 13'],
        viewport: TestConfig.viewports.mobile
      }
    },
    {
      name: 'tablet',
      use: {
        ...devices['iPad Pro'],
        viewport: TestConfig.viewports.tablet
      }
    },
    {
      name: 'desktop-firefox',
      use: {
        ...devices['Desktop Firefox'],
        viewport: TestConfig.viewports.desktop
      }
    }
  ],

  // Global setup and teardown
  globalSetup: './utils/global-setup.js',
  globalTeardown: './utils/global-teardown.js',

  // Test timeout configuration
  timeout: TestConfig.timeouts.test,
  expect: {
    timeout: TestConfig.timeouts.assertion
  },

  // Web server configuration for local testing
  webServer: process.env.START_LOCAL_SERVER
    ? {
      command: 'npm run serve',
      port: 3000,
      reuseExistingServer: !process.env.CI
    }
    : undefined
});
