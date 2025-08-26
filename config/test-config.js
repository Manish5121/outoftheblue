/**
 * Centralized test configuration for ecommerce browser automation
 * Contains all configurable parameters for product page testing, image validation, and error detection
 */

export const TestConfig = {
  // Timeout configurations (in milliseconds)
  timeouts: {
    // Default page load timeout as per requirements
    navigation: 30000,

    // Element action timeout
    action: 10000,

    // Overall test timeout
    test: 60000,

    // Assertion timeout
    assertion: 5000,

    // Image loading timeout
    imageLoad: 15000,

    // Network request timeout
    networkRequest: 10000
  },

  // Viewport configurations for responsive testing
  viewports: {
    desktop: {
      width: 1920,
      height: 1080
    },
    mobile: {
      width: 375,
      height: 812
    },
    tablet: {
      width: 768,
      height: 1024
    }
  },

  // Product page validation selectors
  productPageSelectors: {
    // Generic selectors that work across platforms
    generic: {
      productTitle: [
        'h1[data-testid="product-title"]',
        'h1.product-title',
        'h1.product__title',
        '.product-meta h1',
        '[data-product-title]'
      ],
      productPrice: [
        '[data-testid="product-price"]',
        '.product-price',
        '.price',
        '.product__price',
        '[data-product-price]'
      ],
      productDescription: [
        '[data-testid="product-description"]',
        '.product-description',
        '.product__description',
        '.rte'
      ],
      addToCartButton: [
        '[data-testid="add-to-cart"]',
        'button[name="add"]',
        '.btn-product-add',
        '.product-form__cart-submit',
        '[data-add-to-cart]'
      ],
      productVariants: [
        '.product-variants',
        '.product-form__variants',
        '.variant-selector',
        '[data-product-variants]'
      ],
      productImages: [
        '.product-media img',
        '.product-gallery img',
        '.product__media img',
        '[data-product-image]'
      ]
    },

    bigcommerce: {
      productTitle: '.productView-title',
      productPrice: '.price--current',
      productDescription: '.productView-description',
      addToCartButton: '#form-action-addToCart',
      productVariants: '.productView-options',
      productImages: '.productView-image img'
    }
  },

  // Image validation configuration
  imageValidation: {
    // Minimum image dimensions
    minDimensions: {
      width: 100,
      height: 100
    },

    // Maximum image dimensions (for performance)
    maxDimensions: {
      width: 4000,
      height: 4000
    },

    // Supported image formats
    supportedFormats: ['jpg', 'jpeg', 'png', 'webp', 'svg'],

    // Required alt text patterns
    altTextPatterns: {
      required: true,
      minLength: 3,
      maxLength: 250
    },

    // Image loading strategies
    loadingStrategies: {
      lazy: true,
      eager: true
    }
  },

  // Error detection configuration
  errorDetection: {
    // Error severity levels
    severityLevels: {
      CRITICAL: 'critical',
      WARNING: 'warning',
      INFO: 'info'
    },

    // HTTP status codes to monitor
    httpStatusCodes: {
      success: [200, 201, 202, 204, 206, 304],
      clientError: [400, 401, 403, 404, 405, 409, 422, 429],
      serverError: [500, 501, 502, 503, 504, 505]
    },

    // Console message types to capture
    consoleMessageTypes: {
      error: true,
      warning: true,
      info: false, // Usually too noisy
      debug: false,
      trace: false
    },

    // Network resource types to monitor
    monitoredResourceTypes: [
      'document',
      'stylesheet',
      'script',
      'image',
      'font',
      'xhr',
      'fetch'
    ],

    // Third-party domains to monitor
    thirdPartyDomains: [
      'google-analytics.com',
      'googletagmanager.com',
      'facebook.com',
      'shopifycdn.com',
      'bigcommerce.com',
      'stripe.com',
      'paypal.com'
    ]
  },

  // Performance thresholds
  performance: {
    // Page load metrics (in milliseconds)
    pageLoad: {
      domContentLoaded: 3000,
      load: 5000,
      networkIdle: 2000
    },

    // Resource loading thresholds
    resourceLoading: {
      firstContentfulPaint: 2000,
      largestContentfulPaint: 4000,
      cumulativeLayoutShift: 0.1
    }
  },

  // Test data and URLs
  testData: {
    // Sample product URLs for testing (to be configured per environment)
    sampleUrls: {
      shopify: [
        // Add actual Shopify product URLs here
      ],
      bigcommerce: [
        // Add actual BigCommerce product URLs here
      ]
    },

    // Test user agents
    userAgents: {
      desktop: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      mobile:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15',
      tablet:
        'Mozilla/5.0 (iPad; CPU OS 15_0 like Mac OS X) AppleWebKit/605.1.15'
    }
  },

  // Reporting configuration
  reporting: {
    // Screenshot settings
    screenshots: {
      onFailure: true,
      onSuccess: false,
      fullPage: true,
      quality: 80
    },

    // Video recording
    video: {
      enabled: true,
      onFailure: true,
      quality: 'medium'
    },

    // Report formats
    formats: ['html', 'json', 'junit'],

    // Report retention
    retention: {
      days: 30,
      maxReports: 100
    }
  }
};

// Environment-specific overrides
if (process.env.NODE_ENV === 'production') {
  TestConfig.timeouts.navigation = 45000; // Longer timeout for production
  TestConfig.reporting.video.enabled = false; // Disable video in production
}

if (process.env.NODE_ENV === 'development') {
  TestConfig.errorDetection.consoleMessageTypes.info = true; // Enable info logs in dev
  TestConfig.errorDetection.consoleMessageTypes.debug = true; // Enable debug logs in dev
}

export default TestConfig;
