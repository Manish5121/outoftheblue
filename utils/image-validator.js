/**
 * Image Validator Utility
 * Simple and effective image validation for ecommerce testing
 */

import { TestConfig } from '../config/test-config.js';

export class ImageValidator {
  constructor() {
    this.validImages = [];
    this.invalidImages = [];
    this.brokenImages = [];
  }

  /**
   * Validate all images on the page
   * @param {Page} page - Playwright page object
   * @returns {Object} Validation results
   */
  async validateAllImages(page) {
    // Get all images on the page
    const images = await page.locator('img').all();

    for (const image of images) {
      await this.validateSingleImage(page, image);
    }

    return this.getValidationSummary();
  }

  /**
   * Validate a single image element
   * @param {Page} page - Playwright page object
   * @param {Locator} image - Image element locator
   */
  async validateSingleImage(page, image) {
    try {
      const imageData = await this.getImageData(image);

      // Check if image loaded successfully
      const isLoaded = await this.checkImageLoaded(image);
      if (!isLoaded) {
        this.brokenImages.push({
          ...imageData,
          issue: 'Failed to load',
          timestamp: new Date().toISOString()
        });
        return;
      }

      // Validate HTTP status
      const httpValid = await this.validateImageHTTPStatus(page, imageData.src);

      // Validate dimensions
      const dimensionsValid = await this.validateImageDimensions(image);

      // Validate alt text
      const altTextValid = this.validateAltText(imageData.alt);

      const validationResult = {
        ...imageData,
        httpValid,
        dimensionsValid,
        altTextValid,
        isValid: httpValid && dimensionsValid && altTextValid,
        timestamp: new Date().toISOString()
      };

      if (validationResult.isValid) {
        this.validImages.push(validationResult);
      } else {
        this.invalidImages.push(validationResult);
      }
    } catch (error) {
      this.brokenImages.push({
        src: 'unknown',
        error: error.message,
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Get basic image data
   * @param {Locator} image - Image element locator
   * @returns {Object} Image data
   */
  async getImageData(image) {
    return {
      src: (await image.getAttribute('src')) || '',
      alt: (await image.getAttribute('alt')) || '',
      loading: (await image.getAttribute('loading')) || 'eager'
    };
  }

  /**
   * Check if image has loaded successfully
   * @param {Locator} image - Image element locator
   * @returns {boolean} True if image loaded
   */
  async checkImageLoaded(image) {
    try {
      // Check if image is complete and has natural dimensions
      const isComplete = await image.evaluate((img) => {
        return img.complete && img.naturalWidth > 0 && img.naturalHeight > 0;
      });

      return isComplete;
    } catch {
      return false;
    }
  }

  /**
   * Validate image HTTP status
   * @param {Page} page - Playwright page object
   * @param {string} imageSrc - Image source URL
   * @returns {boolean} True if HTTP status is valid
   */
  async validateImageHTTPStatus(page, imageSrc) {
    if (!imageSrc) return false;

    try {
      // Make a request to check the image status
      const response = await page.request.get(imageSrc);
      const status = response.status();

      return TestConfig.errorDetection.httpStatusCodes.success.includes(status);
    } catch {
      return false;
    }
  }

  /**
   * Validate image dimensions
   * @param {Locator} image - Image element locator
   * @returns {boolean} True if dimensions are valid
   */
  async validateImageDimensions(image) {
    try {
      const dimensions = await image.evaluate((img) => ({
        width: img.naturalWidth,
        height: img.naturalHeight
      }));

      const config = TestConfig.imageValidation;

      return (
        dimensions.width >= config.minDimensions.width &&
        dimensions.height >= config.minDimensions.height &&
        dimensions.width <= config.maxDimensions.width &&
        dimensions.height <= config.maxDimensions.height
      );
    } catch {
      return false;
    }
  }

  /**
   * Validate alt text for accessibility
   * @param {string} altText - Alt text content
   * @returns {boolean} True if alt text is valid
   */
  validateAltText(altText) {
    const config = TestConfig.imageValidation.altTextPatterns;

    if (!config.required) return true;
    if (!altText) return false;

    return (
      altText.length >= config.minLength && altText.length <= config.maxLength
    );
  }

  /**
   * Test lazy loading functionality
   * @param {Page} page - Playwright page object
   * @returns {Object} Lazy loading test results
   */
  async testLazyLoading(page) {
    const lazyImages = await page.locator('img[loading="lazy"]').all();
    const results = [];

    for (const image of lazyImages) {
      const isInViewport = await image.isVisible();
      const isLoaded = await this.checkImageLoaded(image);

      results.push({
        src: await image.getAttribute('src'),
        inViewport: isInViewport,
        loaded: isLoaded,
        lazyLoadWorking: !isInViewport || isLoaded
      });
    }

    return {
      totalLazyImages: lazyImages.length,
      results,
      allWorking: results.every((r) => r.lazyLoadWorking)
    };
  }

  /**
   * Get validation summary
   * @returns {Object} Summary of validation results
   */
  getValidationSummary() {
    const total =
      this.validImages.length +
      this.invalidImages.length +
      this.brokenImages.length;

    return {
      total,
      valid: this.validImages.length,
      invalid: this.invalidImages.length,
      broken: this.brokenImages.length,
      successRate:
        total > 0 ? ((this.validImages.length / total) * 100).toFixed(2) : 0,
      hasIssues: this.invalidImages.length > 0 || this.brokenImages.length > 0
    };
  }

  /**
   * Get detailed validation report
   * @returns {Object} Detailed validation report
   */
  generateReport() {
    return {
      summary: this.getValidationSummary(),
      validImages: this.validImages,
      invalidImages: this.invalidImages,
      brokenImages: this.brokenImages,
      generatedAt: new Date().toISOString()
    };
  }

  /**
   * Clear all validation results
   */
  clearResults() {
    this.validImages.length = 0;
    this.invalidImages.length = 0;
    this.brokenImages.length = 0;
  }
}

export default ImageValidator;
