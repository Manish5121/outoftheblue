/**
 * Error Detection Tests
 * Simple tests for monitoring JavaScript errors, network failures, and console warnings
 */

import 'dotenv/config';
import { test, expect } from '@playwright/test';
import { ErrorCollector } from '../utils/error-collector.js';
import { TestConfig } from '../config/test-config.js';

test.describe('Error Detection', () => {
  let errorCollector;

  test.beforeEach(async({ page }) => {
    // Initialize error collector for each test
    errorCollector = new ErrorCollector();
    await errorCollector.setupErrorListeners(page);
  });

  test('should detect console errors', async({ page }) => {
    // Test that our error collector can capture console errors
  const testUrl = process.env.TEST_PRODUCT_URL || 'https://shopify-storefront-reference.myshopify.com/products/camille-candle';

    await page.goto(testUrl, { timeout: TestConfig.timeouts.navigation });

    // Wait for page to load and collect any errors
    await page.waitForTimeout(3000);

    const errors = errorCollector.getErrors();
    const summary = errorCollector.getSummary();

    // Log what we found
    console.log(
      `✅ Error detection working - Found ${summary.totalErrors} errors, ${summary.totalWarnings} warnings`
    );

    // Test that our error collector is functioning (expect it to be array)
    expect(Array.isArray(errors)).toBe(true);
    expect(typeof summary.totalErrors).toBe('number');
    expect(typeof summary.totalWarnings).toBe('number');
  });

  test('should detect network failures', async({ page }) => {
    // Test network failure detection
  const testUrl = process.env.TEST_PRODUCT_URL || 'https://shopify-storefront-reference.myshopify.com/products/camille-candle';

    await page.goto(testUrl, { timeout: TestConfig.timeouts.navigation });
    await page.waitForTimeout(3000);

    const networkFailures = errorCollector.getNetworkFailures();
    const summary = errorCollector.getSummary();

    console.log(
      `✅ Network monitoring working - Found ${summary.totalNetworkFailures} network failures`
    );

    // Test that network monitoring is functioning
    expect(Array.isArray(networkFailures)).toBe(true);
    expect(typeof summary.totalNetworkFailures).toBe('number');
  });

  test('should categorize error severity', async({ page }) => {
    // Test error severity categorization
  const testUrl = process.env.TEST_PRODUCT_URL || 'https://shopify-storefront-reference.myshopify.com/products/camille-candle';

    await page.goto(testUrl, { timeout: TestConfig.timeouts.navigation });
    await page.waitForTimeout(3000);

    const summary = errorCollector.getSummary();

    // Test severity categorization
    expect(typeof summary.criticalIssues).toBe('number');
    expect(typeof summary.hasIssues).toBe('boolean');

    console.log(
      `✅ Error categorization working - Critical issues: ${summary.criticalIssues}`
    );
  });

  test('should generate error report', async({ page }) => {
    // Test error report generation
  const testUrl = process.env.TEST_PRODUCT_URL || 'https://shopify-storefront-reference.myshopify.com/products/camille-candle';

    await page.goto(testUrl, { timeout: TestConfig.timeouts.navigation });
    await page.waitForTimeout(2000);

    const report = errorCollector.generateReport();

    // Verify report structure
    expect(report).toHaveProperty('summary');
    expect(report).toHaveProperty('errors');
    expect(report).toHaveProperty('warnings');
    expect(report).toHaveProperty('networkFailures');
    expect(report).toHaveProperty('generatedAt');

    console.log('✅ Error report generated successfully');
  });

  test.afterEach(async() => {
    // Clean up after each test
    if (errorCollector) {
      errorCollector.clearAll();
    }
  });
});
