/**
 * Product Page Tests
 * Simple tests for validating critical ecommerce product page functionality
 */

import 'dotenv/config';
import { test, expect } from '@playwright/test';
import { ErrorCollector } from '../utils/error-collector.js';
import { PageHelpers } from '../utils/page-helpers.js';
import { TestConfig } from '../config/test-config.js';

test.describe('Product Page Validation', () => {
  let errorCollector;
  let pageHelpers;

  test.beforeEach(async({ page }) => {
    // Initialize utilities for each test
    errorCollector = new ErrorCollector();
    pageHelpers = new PageHelpers();

    // Setup error monitoring
    await errorCollector.setupErrorListeners(page);
  });

  test('should load product page within timeout', async({ page }) => {
    // Test basic page loading - most fundamental requirement
  const testUrl = process.env.TEST_PRODUCT_URL || 'https://shopify-storefront-reference.myshopify.com/products/camille-candle';

    console.log(`Testing page load for: ${testUrl}`);

    // Navigate with configured timeout (30 seconds as per requirements)
    await page.goto(testUrl, {
      timeout: TestConfig.timeouts.navigation,
      waitUntil: 'domcontentloaded'
    });

    // Verify page loaded successfully
    const title = await page.title();
    expect(title).toBeTruthy();
    expect(title.length).toBeGreaterThan(0);

    console.log(`✅ Page loaded successfully: ${title}`);
  });

  test('should find product title', async({ page }) => {
    // Test product title detection - core requirement
  const testUrl = process.env.TEST_PRODUCT_URL || 'https://shopify-storefront-reference.myshopify.com/products/camille-candle';

    await page.goto(testUrl, { timeout: TestConfig.timeouts.navigation });

    // Wait for page to fully load
    await pageHelpers.waitForPageLoad(page);

    // Validate product title
    const titleResult = await pageHelpers.validateProductTitle(page);

    expect(titleResult.valid).toBe(true);
    expect(titleResult.text).toBeTruthy();
    expect(titleResult.visible).toBe(true);

    console.log(`✅ Product title found: "${titleResult.text}" (selector: ${titleResult.selector})`);
  });

  test('should find product price', async({ page }) => {
    // Test product price detection - core requirement
  const testUrl = process.env.TEST_PRODUCT_URL || 'https://shopify-storefront-reference.myshopify.com/products/camille-candle';

    await page.goto(testUrl, { timeout: TestConfig.timeouts.navigation });
    await pageHelpers.waitForPageLoad(page);

    // Validate product price
    const priceResult = await pageHelpers.validateProductPrice(page);

    expect(priceResult.valid).toBe(true);
    expect(priceResult.text).toBeTruthy();
    expect(priceResult.visible).toBe(true);

    console.log(`✅ Product price found: "${priceResult.text}" (selector: ${priceResult.selector})`);
  });

  test('should find add to cart button', async({ page }) => {
    // Test add to cart functionality - core requirement
  const testUrl = process.env.TEST_PRODUCT_URL || 'https://shopify-storefront-reference.myshopify.com/products/camille-candle';

    await page.goto(testUrl, { timeout: TestConfig.timeouts.navigation });
    await pageHelpers.waitForPageLoad(page);

    // Validate add to cart button
    const buttonResult = await pageHelpers.validateAddToCartButton(page);

    expect(buttonResult.valid).toBe(true);
    expect(buttonResult.visible).toBe(true);
    expect(buttonResult.enabled).toBe(true);

    console.log(`✅ Add to cart button found: "${buttonResult.text}" (selector: ${buttonResult.selector})`);
  });

  test('should find product description', async({ page }) => {
    // Test product description detection - core requirement
  const testUrl = process.env.TEST_PRODUCT_URL || 'https://shopify-storefront-reference.myshopify.com/products/camille-candle';

    await page.goto(testUrl, { timeout: TestConfig.timeouts.navigation });
    await pageHelpers.waitForPageLoad(page);

    // Validate product description
    const descriptionResult = await pageHelpers.validateProductDescription(page);

    expect(descriptionResult.valid).toBe(true);
    expect(descriptionResult.text).toBeTruthy();
    expect(descriptionResult.visible).toBe(true);

    console.log(`✅ Product description found: "${descriptionResult.text.substring(0, 100)}..." (selector: ${descriptionResult.selector})`);
  });

  test('should detect platform correctly', async({ page }) => {
    // Test platform detection capability
  const testUrl = process.env.TEST_PRODUCT_URL || 'https://shopify-storefront-reference.myshopify.com/products/camille-candle';

    await page.goto(testUrl, { timeout: TestConfig.timeouts.navigation });

    // Detect platform
    const platform = await pageHelpers.detectPlatform(page);

    expect(platform).toBeTruthy();
    expect(['shopify', 'bigcommerce', 'unknown']).toContain(platform);

    console.log(`✅ Platform detected: ${platform}`);
  });

  test('should not have critical errors', async({ page }) => {
    // Test error detection - ensure page quality
  const testUrl = process.env.TEST_PRODUCT_URL || 'https://shopify-storefront-reference.myshopify.com/products/camille-candle';

    await page.goto(testUrl, { timeout: TestConfig.timeouts.navigation });
    await pageHelpers.waitForPageLoad(page);

    // Wait for errors to be collected
    await page.waitForTimeout(2000);

    // Check for critical issues
    const hasCritical = errorCollector.hasCriticalIssues();
    const summary = errorCollector.getSummary();

    // Log what we found
    console.log(
      `Errors: ${summary.totalErrors}, Warnings: ${summary.totalWarnings}, Network Failures: ${summary.totalNetworkFailures}`
    );

    // Only fail if there are actual critical errors (not warnings or network failures)
    expect(summary.totalErrors).toBe(0);
    expect(summary.criticalIssues || 0).toBe(0);
    // Optionally, just warn if there are network failures or many warnings
    if (summary.totalNetworkFailures > 0 || summary.totalWarnings > 0) {
      console.warn('⚠️ Non-critical issues detected:', summary);
    }
  });

  test.afterEach(async() => {
    // Clean up after each test
    if (errorCollector) {
      const summary = errorCollector.getSummary();
      if (summary.hasIssues) {
        console.log('⚠️ Issues found in test:', summary);
      }
    }
  });
});
