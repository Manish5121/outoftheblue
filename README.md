# 🎯 Browser Test Automation Tool

A comprehensive browser test automation tool designed to validate critical functionality on ecommerce websites built on **Shopify** and **BigCommerce** platforms using **Playwright**.

## 🚀 Quick Start

### Prerequisites
- **Node.js 16+** (required for ES modules)
- **npm** or **yarn** package manager
- **Internet connection** (for downloading Playwright browsers)

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Install Playwright browsers
npm run install:browsers
```

### First Time Setup & Run

```bash
# 3. Configure your website and run tests
npm run config
```

This will:
- ✅ Guide you through website configuration
- ✅ Set up test parameters
- ✅ Run tests automatically
- ✅ Generate comprehensive reports

## 📋 What This Tool Tests

### 🛍️ **Product Page Validation**
- ✅ **Page load completion** within configurable timeout (default: 30s)
- ✅ **Product title/name** detection and validation
- ✅ **Product price display** verification
- ✅ **Product description** content validation
- ✅ **Add to cart button** functionality testing
- ✅ **Platform detection** (Shopify/BigCommerce)
- ✅ **Meta information** validation (page title, description)

### 🖼️ **Image Loading Validation**
- ✅ **Primary product images** load successfully
- ✅ **Product gallery images** (thumbnails and full-size)
- ✅ **Image alt-text** presence for accessibility
- ✅ **Image dimensions** validation
- ✅ **Broken image detection** (404 errors)
- ✅ **Lazy-loaded images** testing

### 🐛 **Error Detection**
- ✅ **JavaScript console errors** monitoring
- ✅ **Network request failures** (4xx, 5xx HTTP responses)
- ✅ **Resource loading failures** (CSS, JS, images)
- ✅ **Error categorization** (critical, warning, informational)
- ✅ **Detailed error context** and stack traces

## 🎮 Usage Guide

### **Method 1: Interactive Configuration (Recommended)**

```bash
# Complete setup and run in one command
npm run config
```

**What happens:**
1. Interactive prompts for website configuration
2. Automatic test execution
3. Comprehensive report generation

### **Method 2: Command Line Options**

```bash
# Run with existing configuration
npm run run:desktop      # Desktop testing
npm run run:mobile       # Mobile testing  
npm run run:tablet       # Tablet testing

# Direct CLI usage
node cli-run.js desktop
node cli-run.js mobile
```

### **Method 3: Individual Test Suites**

```bash
# Run specific test categories
npm run test:product     # Product page tests only
npm run test:images      # Image validation tests only
npm run test:errors      # Error detection tests only

# Run all tests
npm test
```

## ⚙️ Configuration

### **Interactive Configuration**

When you run `npm run config`, you'll be prompted for:

#### **🌐 Website Configuration**
- **Base URL**: Your ecommerce website domain
- **Product URLs**: Comma-separated list of product page URLs
- **Authentication**: Username/password (if required)
- **Custom Headers**: JSON format (e.g., `{"User-Agent": "Custom"}`)
- **Custom Cookies**: JSON array format

#### **⚙️ Test Configuration**
- **Navigation Timeout**: Page load timeout (default: 30s)
- **Selector Timeout**: Element detection timeout (default: 10s)
- **Retry Attempts**: Number of retries for flaky tests (default: 2)
- **Test Intervals**: Cron format or milliseconds for automated testing

#### **🚨 Error Tolerance**
- **Max Warnings**: Maximum warnings before test fails (default: 10)
- **Max Network Failures**: Maximum network failures before test fails (default: 5)
- **Max Critical Errors**: Maximum critical errors before test fails (default: 0)

### **Configuration File**

Your configuration is saved to `config/user-config.json`:

```json
{
  "website": {
    "baseUrl": "https://your-store.com",
    "productUrls": [
      "https://your-store.com/products/product-1",
      "https://your-store.com/products/product-2"
    ],
    "auth": {
      "username": "your-username",
      "password": "your-password"
    },
    "headers": {},
    "cookies": []
  },
  "test": {
    "timeouts": {
      "navigation": 30000,
      "selector": 10000
    },
    "retries": 2,
    "errorTolerance": {
      "maxWarnings": 10,
      "maxNetworkFailures": 5,
      "maxCriticalErrors": 0
    }
  }
}
```

## 📊 Reports

### **Generated Reports**

After running tests, you'll get multiple report formats:

#### **1. Text Report (Recommended)**
```bash
# View the latest text report
cat reports/test-report-*.txt
```

**Features:**
- 📋 Configuration summary
- 📊 Test results overview
- 🔍 Detailed test breakdown
- 💡 Recommendations and next steps

#### **2. HTML Report (Interactive)**
```bash
# Open interactive HTML report
npm run report
```

**Features:**
- 📈 Interactive dashboard
- 🖼️ Screenshots of failed tests
- 🎥 Video recordings
- 🔍 Detailed error traces

#### **3. JSON Report (Programmatic)**
```bash
# View raw JSON data
cat reports/test-results.json
```

**Features:**
- 📊 Complete test data
- 🔧 API integration ready
- 📈 Custom reporting capabilities

#### **4. JUnit Report (CI/CD)**
```bash
# View CI/CD compatible report
cat reports/junit-results.xml
```

**Features:**
- 🚀 CI/CD pipeline integration
- 📊 Jenkins/GitLab compatibility
- 📈 Test metrics for monitoring

## 🎯 Example Output

### **Text Report Sample**
```
╔══════════════════════════════════════════════════════════════════════════════╗
║                    BROWSER TEST AUTOMATION TOOL - REPORT                     ║
║                                                                              ║
║  Generated: 8/25/2025, 11:58:58 AM                                          ║
╚══════════════════════════════════════════════════════════════════════════════╝

📋 CONFIGURATION SUMMARY
═══════════════════════════════════════════════════════════════════════════════

🌐 Website Configuration:
   • Base URL: https://shop.app
   • Product URLs: 1 configured
   • Authentication: Disabled

📊 TEST RESULTS SUMMARY
═══════════════════════════════════════════════════════════════════════════════

🎯 Overall Results:
   • Total Tests: 16
   • ✅ Passed: 16
   • ❌ Failed: 0
   • ⏱️ Duration: 116.0 seconds
   • 📈 Success Rate: 100.0%

📦 PRODUCT PAGE VALIDATION
───────────────────────────────────────────────────────────────────────────────

   ✅ PASS should find product title
      Duration: 35.9s
      Output: ✅ Product title found: "Essential Short Sleeve Crew Tee - Black"

   ✅ PASS should find product price
      Duration: 34.0s
      Output: ✅ Product price found: "$7.00"

💡 RECOMMENDATIONS
═══════════════════════════════════════════════════════════════════════════════

✅ All tests passed successfully! Your ecommerce website is functioning correctly.

🎯 Next Steps:
   • Monitor performance regularly
   • Set up automated testing in CI/CD pipeline
   • Consider implementing checkout flow testing
```

## 🔧 Advanced Usage

### **Environment Variables**

```bash
# Set environment variables for automation
export BASE_URL="https://your-store.com"
export TEST_PRODUCT_URL="https://your-store.com/products/test-product"
export HEADED=true  # Run with browser UI visible
export NODE_ENV=production
```

### **CI/CD Integration**

```yaml
# GitHub Actions example
- name: Run E2E Tests
  run: |
    npm install
    npm run install:browsers
    npm run config  # Interactive setup
    npm run run:desktop
```

### **Custom Test Configuration**

```javascript
// Modify config/test-config.js for custom selectors
export const TestConfig = {
  productPageSelectors: {
    custom: {
      productTitle: ['h1.custom-title', '.product-name'],
      productPrice: ['.custom-price', '[data-price]'],
      addToCartButton: ['.buy-button', '[data-add-to-cart]']
    }
  }
};
```

## 🐛 Troubleshooting

### **Common Issues**

#### **1. "No user configuration found"**
```bash
# Solution: Run configuration first
npm run config
```

#### **2. "Playwright browsers not installed"**
```bash
# Solution: Install browsers
npm run install:browsers
```

#### **3. "Tests failing due to selectors"**
```bash
# Solution: Check website structure or update selectors
# Review test output for specific selector failures
```

#### **4. "Network timeouts"**
```bash
# Solution: Increase timeout in configuration
# Default: 30s, increase to 60s for slower sites
```

### **Debug Mode**

```bash
# Run tests with browser UI visible
npm run test:headed

# Run tests in debug mode
npm run test:debug

# Run tests with UI mode
npm run test:ui
```

## 📁 Project Structure

```
task-sol/
├── 📋 config/                    # Configuration files
│   ├── test-config.js           # Test configuration
│   └── user-config.json         # User configuration
├── 🧪 tests/                    # Test files
│   ├── product-page.test.js     # Product page validation
│   ├── image-loading.test.js    # Image validation
│   └── error-detection.test.js  # Error detection
├── 🛠️ utils/                    # Utility functions
│   ├── error-collector.js       # Error detection system
│   ├── image-validator.js       # Image validation system
│   ├── page-helpers.js          # Page interaction helpers
│   ├── text-reporter.js         # Text report generator
│   ├── global-setup.js          # Test setup
│   └── global-teardown.js       # Test cleanup
├── 📊 reports/                  # Generated reports
├── 🎭 playwright.config.js      # Playwright configuration
├── 📦 package.json              # Project dependencies
├── ⚙️ cli-config.js             # Interactive configuration tool
├── 🚀 cli-run.js                # Test runner
└── 📖 README.md                 # This file
```

## 🎯 Supported Platforms

### **Ecommerce Platforms**
- ✅ **Shopify** - Full support with platform detection
- ✅ **BigCommerce** - Full support with platform detection
- ✅ **Custom Platforms** - Generic selectors with fallbacks

### **Browsers**
- ✅ **Chrome** - Primary browser (headless)
- ✅ **Firefox** - Secondary browser
- ✅ **Safari** - WebKit engine

### **Viewports**
- ✅ **Desktop** - 1920x1080
- ✅ **Mobile** - 375x812 (iPhone)
- ✅ **Tablet** - 768x1024 (iPad)

## 🤝 Contributing

1. Follow the established code structure
2. Add tests for new features
3. Update documentation
4. Ensure all tests pass

## 📄 License

MIT License - see LICENSE file for details.

---

**Built with ❤️ using Playwright for robust ecommerce testing**

**Need help?** Check the troubleshooting section or contact your development team.
