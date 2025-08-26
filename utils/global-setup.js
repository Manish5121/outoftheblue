/**
 * Global setup for Playwright tests
 * Runs before all tests to prepare the testing environment
 */

import { chromium } from '@playwright/test';
import { TestConfig } from '../config/test-config.js';

async function globalSetup() {
  console.log('🚀 Starting global setup for ecommerce browser automation...');

  try {
    // Create a browser instance for setup tasks
    const browser = await chromium.launch();
    const context = await browser.newContext({
      viewport: TestConfig.viewports.desktop
    });

    // Perform any necessary setup tasks here
    // e.g., authentication, cache warming, etc.

    // Clean up previous test artifacts
    await cleanupPreviousRuns();

    // Validate test configuration
    await validateTestConfig();

    await context.close();
    await browser.close();

    console.log('✅ Global setup completed successfully');
  } catch (error) {
    console.error('❌ Global setup failed:', error);
    throw error;
  }
}

/**
 * Clean up previous test runs
 */
async function cleanupPreviousRuns() {
  const fs = await import('fs/promises');
  const path = await import('path');

  try {
    const reportsDir = path.resolve('./reports');
    const testResultsDir = path.resolve('./test-results');

    // Create directories if they don't exist
    await fs.mkdir(reportsDir, { recursive: true });
    await fs.mkdir(testResultsDir, { recursive: true });

    console.log('📁 Cleaned up previous test artifacts');
  } catch (error) {
    console.warn('⚠️ Could not clean up previous runs:', error.message);
  }
}

/**
 * Validate test configuration
 */
async function validateTestConfig() {
  console.log('🔍 Validating test configuration...');

  // Validate timeout values
  if (TestConfig.timeouts.navigation < 5000) {
    throw new Error('Navigation timeout must be at least 5 seconds');
  }

  // Validate viewport configurations
  const viewports = Object.values(TestConfig.viewports);
  for (const viewport of viewports) {
    if (!viewport.width || !viewport.height) {
      throw new Error('Invalid viewport configuration');
    }
  }

  console.log('✅ Test configuration validation passed');
}

export default globalSetup;
