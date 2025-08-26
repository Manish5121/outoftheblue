/**
 * Page Helper Utility
 * Simple and effective page interaction helpers for ecommerce testing
 */

import { TestConfig } from '../config/test-config.js';

export class PageHelpers {
  constructor() {
    this.detectedPlatform = null;
    this.productElements = {};
  }

  /**
   * Detect the ecommerce platform (Shopify or BigCommerce)
   * @param {Page} page - Playwright page object
   * @returns {string} Platform name ('shopify', 'bigcommerce', or 'unknown')
   */
  async detectPlatform(page) {
    try {
      // Check for Shopify indicators
      const shopifyIndicators = [
        'script[src*="shopify"]',
        'meta[name="shopify-checkout-api-token"]',
        'script[src*="cdn.shopify.com"]',
        'body[class*="shopify"]'
      ];

      // Check for BigCommerce indicators
      const bigCommerceIndicators = [
        'script[src*="bigcommerce"]',
        'meta[name="stencil-config"]',
        'script[src*="cdn11.bigcommerce.com"]',
        'body[class*="bigcommerce"]'
      ];

      // Test for Shopify
      for (const selector of shopifyIndicators) {
        const element = await page.locator(selector).first();
        if ((await element.count()) > 0) {
          this.detectedPlatform = 'shopify';
          return 'shopify';
        }
      }

      // Test for BigCommerce
      for (const selector of bigCommerceIndicators) {
        const element = await page.locator(selector).first();
        if ((await element.count()) > 0) {
          this.detectedPlatform = 'bigcommerce';
          return 'bigcommerce';
        }
      }

      this.detectedPlatform = 'unknown';
      return 'unknown';
    } catch {
      this.detectedPlatform = 'unknown';
      return 'unknown';
    }
  }

  /**
   * Wait for page to load completely
   * @param {Page} page - Playwright page object
   * @param {Object} options - Loading options
   */
  async waitForPageLoad(page, options = {}) {
    const timeout = options.timeout || TestConfig.timeouts.navigation;

    try {
      // Wait for basic page load
      await page.waitForLoadState('domcontentloaded', { timeout });

      // Wait for network to be idle
      await page.waitForLoadState('networkidle', { timeout });

      // Additional wait for any lazy-loaded content
      await page.waitForTimeout(1000);

      return true;
    } catch {
      return false;
    }
  }

  /**
   * Find product elements on the page
   * @param {Page} page - Playwright page object
   * @returns {Object} Found product elements
   */
  async findProductElements(page) {
    const platform = this.detectedPlatform || (await this.detectPlatform(page));
    const selectors = this.getSelectorsForPlatform(platform);

    this.productElements = {
      title: await this.findElement(page, selectors.productTitle),
      price: await this.findElement(page, selectors.productPrice),
      description: await this.findElement(page, selectors.productDescription),
      addToCartButton: await this.findElement(page, selectors.addToCartButton),
      variants: await this.findElement(page, selectors.productVariants),
      images: await this.findElements(page, selectors.productImages)
    };

    return this.productElements;
  }

  /**
   * Get selectors based on detected platform
   * @param {string} platform - Detected platform
   * @returns {Object} Platform-specific selectors
   */
  getSelectorsForPlatform(platform) {
    const config = TestConfig.productPageSelectors;

    if (platform === 'shopify') {
      return config.shopify;
    } else if (platform === 'bigcommerce') {
      return config.bigcommerce;
    } else {
      return config.generic;
    }
  }

  /**
   * Find a single element using multiple selectors
   * @param {Page} page - Playwright page object
   * @param {Array|string} selectors - CSS selectors to try
   * @returns {Object} Element info or null
   */
  async findElement(page, selectors) {
    const selectorArray = Array.isArray(selectors) ? selectors : [selectors];

    for (const selector of selectorArray) {
      try {
        const element = page.locator(selector).first();
        if ((await element.count()) > 0) {
          return {
            selector,
            element,
            found: true,
            visible: await element.isVisible()
          };
        }
      } catch {
        continue;
      }
    }

    return { found: false, selector: null, element: null, visible: false };
  }

  /**
   * Find multiple elements using multiple selectors
   * @param {Page} page - Playwright page object
   * @param {Array|string} selectors - CSS selectors to try
   * @returns {Array} Array of found elements
   */
  async findElements(page, selectors) {
    const selectorArray = Array.isArray(selectors) ? selectors : [selectors];
    const foundElements = [];

    for (const selector of selectorArray) {
      try {
        const elements = await page.locator(selector).all();
        if (elements.length > 0) {
          foundElements.push({
            selector,
            elements,
            count: elements.length
          });
        }
      } catch {
        continue;
      }
    }

    return foundElements;
  }

  /**
   * Validate product title presence and content
   * @param {Page} page - Playwright page object
   * @returns {Object} Validation result
   */
  async validateProductTitle(page) {
    // Try multiple selectors for product title
    const titleSelectors = [
      'h1.font-bodyTitleLarge',
      'h1[data-testid="product-title"]',
      'h1.product-title',
      'h1.product__title',
      '.product-meta h1',
      '[data-product-title]',
      'h1' // Fallback to any h1
    ];

    for (const selector of titleSelectors) {
      try {
        const title = page.locator(selector).first();
        if ((await title.count()) > 0) {
          const visible = await title.isVisible();
          const text = visible ? await title.textContent() : '';
          if (text && text.trim()) {
            return { 
              valid: true, 
              text: text.trim(), 
              visible, 
              selector,
              issue: null 
            };
          }
        }
      } catch (error) {
        continue;
      }
    }

    return { 
      valid: false, 
      text: '', 
      visible: false, 
      selector: null,
      issue: 'Product title not found or not visible' 
    };
  }

  /**
   * Validate product price display
   * @param {Page} page - Playwright page object
   * @returns {Object} Validation result
   */
  async validateProductPrice(page) {
    // Try multiple selectors for product price
    const priceSelectors = [
      '[data-testid="salePrice"]',
      '[data-testid="product-price"]',
      '.product-price',
      '.price',
      '.product__price',
      '[data-product-price]',
      '.text-text:has-text("US$")',
      '.text-text:has-text("$")',
      ':text-matches("^US?\\$\\d", "i"):not(button):not(a)',
      ':text-matches("^\\$\\d", "i"):not(button):not(a)'
    ];

    for (const selector of priceSelectors) {
      try {
        const price = page.locator(selector).first();
        if ((await price.count()) > 0) {
          const visible = await price.isVisible();
          const text = visible ? await price.textContent() : '';
          if (text && text.trim() && (text.includes('$') || text.includes('US$'))) {
            return { 
              valid: true, 
              text: text.trim(), 
              visible, 
              selector,
              issue: null 
            };
          }
        }
      } catch (error) {
        continue;
      }
    }

    return { 
      valid: false, 
      text: '', 
      visible: false, 
      selector: null,
      issue: 'Product price not found or not visible' 
    };
  }

  /**
   * Validate add to cart button functionality
   * @param {Page} page - Playwright page object
   * @returns {Object} Validation result
   */
  async validateAddToCartButton(page) {
    // Try multiple selectors for add to cart button
    const buttonSelectors = [
      '[data-testid="product-details-purchase-type-link"]',
      '[data-testid="add-to-cart"]',
      'button[name="add"]',
      '.btn-product-add',
      '.product-form__cart-submit',
      '[data-add-to-cart]',
      'a:has-text("Purchase")',
      'a:has-text("Add to Cart")',
      'a:has-text("Buy")',
      'button:has-text("Add to Cart")',
      'button:has-text("Buy")'
    ];

    for (const selector of buttonSelectors) {
      try {
        const button = page.locator(selector).first();
        if ((await button.count()) > 0) {
          const isVisible = await button.isVisible();
          const isEnabled = await button.isEnabled();
          const text = await button.textContent();

          if (isVisible && isEnabled) {
            return {
              valid: true,
              text: text?.trim(),
              visible: isVisible,
              enabled: isEnabled,
              selector,
              issue: null
            };
          }
        }
      } catch (error) {
        continue;
      }
    }

    return { 
      valid: false, 
      text: '', 
      visible: false, 
      enabled: false,
      selector: null,
      issue: 'Add to cart button not found or not functional' 
    };
  }

  /**
   * Validate product description
   * @param {Page} page - Playwright page object
   * @returns {Object} Validation result
   */
  async validateProductDescription(page) {
    // Try multiple selectors for product description
    const descriptionSelectors = [
      'h2:has-text("Description") + *',
      '[data-testid="product-description"]',
      '.product-description',
      '.product__description',
      '.rte',
      'section:has(h2:has-text("Description")) span',
      'ul:has(li)',
      '.DescriptionAndMerchantInfoSection'
    ];

    for (const selector of descriptionSelectors) {
      try {
        const description = page.locator(selector).first();
        if ((await description.count()) > 0) {
          const visible = await description.isVisible();
          const text = visible ? await description.textContent() : '';
          if (text && text.trim() && text.length > 10) {
            return { 
              valid: true, 
              text: text.trim(), 
              visible, 
              selector,
              issue: null 
            };
          }
        }
      } catch (error) {
        continue;
      }
    }

    return { 
      valid: false, 
      text: '', 
      visible: false, 
      selector: null,
      issue: 'Product description not found or not visible' 
    };
  }

  /**
   * Check for product variants (size, color, etc.)
   * @param {Page} page - Playwright page object
   * @returns {Object} Variants information
   */
  async checkProductVariants(page) {
    const variantElements =
      this.productElements.variants ||
      (await this.findElement(
        page,
        this.getSelectorsForPlatform(this.detectedPlatform).productVariants
      ));

    return {
      hasVariants: variantElements.found,
      visible: variantElements.visible,
      selector: variantElements.selector
    };
  }

  /**
   * Validate meta information (title, description)
   * @param {Page} page - Playwright page object
   * @returns {Object} Meta validation results
   */
  async validateMetaInformation(page) {
    try {
      const pageTitle = await page.title();
      const metaDescription = await page
        .locator('meta[name="description"]')
        .getAttribute('content');

      return {
        title: {
          present: !!pageTitle,
          content: pageTitle,
          length: pageTitle?.length || 0
        },
        description: {
          present: !!metaDescription,
          content: metaDescription,
          length: metaDescription?.length || 0
        }
      };
    } catch {
      return {
        title: { present: false, content: null, length: 0 },
        description: { present: false, content: null, length: 0 }
      };
    }
  }

  /**
   * Get summary of all validations
   * @returns {Object} Summary of validation results
   */
  getValidationSummary() {
    return {
      platform: this.detectedPlatform,
      elementsFound: Object.keys(this.productElements).length,
      productElements: this.productElements
    };
  }
}

export default PageHelpers;
