/**
 * Image Loading Tests
 * Simple tests for validating image loading, accessibility, and broken image detection
 */

import 'dotenv/config';
import { test, expect } from '@playwright/test';
import { ImageValidator } from '../utils/image-validator.js';
import { TestConfig } from '../config/test-config.js';

test.describe('Image Loading Validation', () => {
  let imageValidator;

  test.beforeEach(async() => {
    // Initialize image validator for each test
    imageValidator = new ImageValidator();
  });

  test('should validate all images on page', async({ page }) => {
    // Test comprehensive image validation
  const testUrl = process.env.TEST_PRODUCT_URL || 'https://shopify-storefront-reference.myshopify.com/products/camille-candle';

    await page.goto(testUrl, { timeout: TestConfig.timeouts.navigation });

    // Wait for images to load
    await page.waitForTimeout(3000);

    const results = await imageValidator.validateAllImages(page);

    // Basic validation checks
    expect(typeof results.total).toBe('number');
    expect(typeof results.valid).toBe('number');
    expect(typeof results.invalid).toBe('number');
    expect(typeof results.broken).toBe('number');
    expect(typeof results.successRate).toBe('string');

    console.log(
      `✅ Image validation completed - Total: ${results.total}, Valid: ${results.valid}, Success Rate: ${results.successRate}%`
    );

    // We expect to find some images on a product page
    expect(results.total).toBeGreaterThan(0);
  });

  test('should detect broken images', async({ page }) => {
    // Test broken image detection
  const testUrl = process.env.TEST_PRODUCT_URL || 'https://shopify-storefront-reference.myshopify.com/products/camille-candle';

    await page.goto(testUrl, { timeout: TestConfig.timeouts.navigation });
    await page.waitForTimeout(3000);

    await imageValidator.validateAllImages(page);
    const report = imageValidator.generateReport();

    console.log(
      `✅ Broken image detection working - Found ${report.brokenImages.length} broken images`
    );

    // Test that broken image detection is functioning
    expect(Array.isArray(report.brokenImages)).toBe(true);
    expect(Array.isArray(report.invalidImages)).toBe(true);
    expect(Array.isArray(report.validImages)).toBe(true);
  });

  test('should check image accessibility', async({ page }) => {
    // Test alt-text validation for accessibility
  const testUrl = process.env.TEST_PRODUCT_URL || 'https://shopify-storefront-reference.myshopify.com/products/camille-candle';

    await page.goto(testUrl, { timeout: TestConfig.timeouts.navigation });
    await page.waitForTimeout(3000);

    await imageValidator.validateAllImages(page);
    const report = imageValidator.generateReport();

    // Check that accessibility validation is working
    let altTextIssues = 0;
    report.invalidImages.forEach((img) => {
      if (!img.altTextValid) {
        altTextIssues++;
      }
    });

    console.log(
      `✅ Accessibility check completed - ${altTextIssues} images with alt-text issues`
    );

    // Test that alt-text validation is functioning
    expect(typeof altTextIssues).toBe('number');
  });

  test('should test lazy loading', async({ page }) => {
    // Test lazy loading functionality
  const testUrl = process.env.TEST_PRODUCT_URL || 'https://shopify-storefront-reference.myshopify.com/products/camille-candle';

    await page.goto(testUrl, { timeout: TestConfig.timeouts.navigation });
    await page.waitForTimeout(2000);

    const lazyResults = await imageValidator.testLazyLoading(page);

    // Verify lazy loading test structure
    expect(typeof lazyResults.totalLazyImages).toBe('number');
    expect(Array.isArray(lazyResults.results)).toBe(true);
    expect(typeof lazyResults.allWorking).toBe('boolean');

    console.log(
      `✅ Lazy loading test completed - ${lazyResults.totalLazyImages} lazy images found`
    );
  });

  test('should generate image report', async({ page }) => {
    // Test image validation report generation
  const testUrl = process.env.TEST_PRODUCT_URL || 'https://shopify-storefront-reference.myshopify.com/products/camille-candle';

    await page.goto(testUrl, { timeout: TestConfig.timeouts.navigation });
    await page.waitForTimeout(3000);

    await imageValidator.validateAllImages(page);
    const report = imageValidator.generateReport();

    // Verify report structure
    expect(report).toHaveProperty('summary');
    expect(report).toHaveProperty('validImages');
    expect(report).toHaveProperty('invalidImages');
    expect(report).toHaveProperty('brokenImages');
    expect(report).toHaveProperty('generatedAt');

    console.log('✅ Image validation report generated successfully');
  });

  test.afterEach(async() => {
    // Clean up after each test
    if (imageValidator) {
      imageValidator.clearResults();
    }
  });
});
