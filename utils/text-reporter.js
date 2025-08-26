/**
 * Text Report Generator
 * Generates detailed, user-friendly text reports for browser test automation
 */

import fs from 'fs/promises';
import path from 'path';

export class TextReporter {
  constructor() {
    this.reportData = {
      summary: {},
      productTests: {},
      imageTests: {},
      errorTests: {},
      details: {}
    };
  }

  /**
   * Generate comprehensive text report
   * @param {Object} testResults - Test results data
   * @param {Object} userConfig - User configuration
   * @returns {string} Formatted text report
   */
  async generateTextReport(testResults, userConfig) {
    const timestamp = new Date().toLocaleString();
    
    let report = '';
    
    // Header
    report += this.generateHeader(timestamp);
    
    // Configuration Summary
    report += this.generateConfigSummary(userConfig);
    
    // Test Results Summary
    report += this.generateTestSummary(testResults);
    
    // Detailed Results
    report += this.generateDetailedResults(testResults);
    
    // Recommendations
    report += this.generateRecommendations(testResults);
    
    // Footer
    report += this.generateFooter();
    
    return report;
  }

  /**
   * Generate report header
   */
  generateHeader(timestamp) {
    return `
╔══════════════════════════════════════════════════════════════════════════════╗
║                    BROWSER TEST AUTOMATION TOOL - REPORT                     ║
║                                                                              ║
║  Generated: ${timestamp.padEnd(58)} ║
╚══════════════════════════════════════════════════════════════════════════════╝

`;
  }

  /**
   * Generate configuration summary
   */
  generateConfigSummary(config) {
    return `
📋 CONFIGURATION SUMMARY
═══════════════════════════════════════════════════════════════════════════════

🌐 Website Configuration:
   • Base URL: ${config.website?.baseUrl || 'Not configured'}
   • Product URLs: ${config.website?.productUrls?.length || 0} configured
   • Authentication: ${config.website?.auth ? 'Enabled' : 'Disabled'}

⚙️ Test Configuration:
   • Navigation Timeout: ${config.test?.timeouts?.navigation || 30000}ms
   • Selector Timeout: ${config.test?.timeouts?.selector || 10000}ms
   • Retry Attempts: ${config.test?.retries || 2}
   • Max Warnings: ${config.test?.errorTolerance?.maxWarnings || 10}
   • Max Network Failures: ${config.test?.errorTolerance?.maxNetworkFailures || 5}

`;
  }

  /**
   * Generate test results summary
   */
  generateTestSummary(results) {
    const totalTests = results.stats?.expected || 0;
    const passedTests = results.stats?.expected - results.stats?.unexpected || 0;
    const failedTests = results.stats?.unexpected || 0;
    const duration = results.stats?.duration || 0;
    
    return `
📊 TEST RESULTS SUMMARY
═══════════════════════════════════════════════════════════════════════════════

🎯 Overall Results:
   • Total Tests: ${totalTests}
   • ✅ Passed: ${passedTests}
   • ❌ Failed: ${failedTests}
   • ⏱️ Duration: ${(duration / 1000).toFixed(1)} seconds
   • 📈 Success Rate: ${totalTests > 0 ? ((passedTests / totalTests) * 100).toFixed(1) : 0}%

📋 Test Categories:
   • Product Page Tests: ${this.getTestCategoryCount(results, 'product-page')}
   • Image Loading Tests: ${this.getTestCategoryCount(results, 'image-loading')}
   • Error Detection Tests: ${this.getTestCategoryCount(results, 'error-detection')}

`;
  }

  /**
   * Generate detailed test results
   */
  generateDetailedResults(results) {
    let details = `
🔍 DETAILED TEST RESULTS
═══════════════════════════════════════════════════════════════════════════════

`;

    // Product Page Tests
    details += this.generateProductTestDetails(results);
    
    // Image Loading Tests
    details += this.generateImageTestDetails(results);
    
    // Error Detection Tests
    details += this.generateErrorTestDetails(results);
    
    return details;
  }

  /**
   * Generate product test details
   */
  generateProductTestDetails(results) {
    const productTests = this.getTestsByCategory(results, 'product-page');
    
    let details = `
📦 PRODUCT PAGE VALIDATION
───────────────────────────────────────────────────────────────────────────────

`;
    
    if (productTests.length === 0) {
      details += '   No product page tests found in results.\n\n';
      return details;
    }

    productTests.forEach(test => {
      const status = test.ok ? '✅ PASS' : '❌ FAIL';
      const duration = test.tests?.[0]?.results?.[0]?.duration || 0;
      
      details += `   ${status} ${test.title}\n`;
      details += `      Duration: ${(duration / 1000).toFixed(1)}s\n`;
      
      // Add test output if available
      const output = test.tests?.[0]?.results?.[0]?.stdout?.[0]?.text;
      if (output) {
        details += `      Output: ${output.trim()}\n`;
      }
      
      details += '\n';
    });
    
    return details;
  }

  /**
   * Generate image test details
   */
  generateImageTestDetails(results) {
    const imageTests = this.getTestsByCategory(results, 'image-loading');
    
    let details = `
🖼️ IMAGE LOADING VALIDATION
───────────────────────────────────────────────────────────────────────────────

`;
    
    if (imageTests.length === 0) {
      details += '   No image loading tests found in results.\n\n';
      return details;
    }

    imageTests.forEach(test => {
      const status = test.ok ? '✅ PASS' : '❌ FAIL';
      const duration = test.tests?.[0]?.results?.[0]?.duration || 0;
      
      details += `   ${status} ${test.title}\n`;
      details += `      Duration: ${(duration / 1000).toFixed(1)}s\n`;
      
      // Add test output if available
      const output = test.tests?.[0]?.results?.[0]?.stdout?.[0]?.text;
      if (output) {
        details += `      Output: ${output.trim()}\n`;
      }
      
      details += '\n';
    });
    
    return details;
  }

  /**
   * Generate error test details
   */
  generateErrorTestDetails(results) {
    const errorTests = this.getTestsByCategory(results, 'error-detection');
    
    let details = `
🐛 ERROR DETECTION VALIDATION
───────────────────────────────────────────────────────────────────────────────

`;
    
    if (errorTests.length === 0) {
      details += '   No error detection tests found in results.\n\n';
      return details;
    }

    errorTests.forEach(test => {
      const status = test.ok ? '✅ PASS' : '❌ FAIL';
      const duration = test.tests?.[0]?.results?.[0]?.duration || 0;
      
      details += `   ${status} ${test.title}\n`;
      details += `      Duration: ${(duration / 1000).toFixed(1)}s\n`;
      
      // Add test output if available
      const output = test.tests?.[0]?.results?.[0]?.stdout?.[0]?.text;
      if (output) {
        details += `      Output: ${output.trim()}\n`;
      }
      
      details += '\n';
    });
    
    return details;
  }

  /**
   * Generate recommendations
   */
  generateRecommendations(results) {
    const failedTests = results.stats?.unexpected || 0;
    const totalTests = results.stats?.expected || 0;
    
    let recommendations = `
💡 RECOMMENDATIONS
═══════════════════════════════════════════════════════════════════════════════

`;

    if (failedTests === 0) {
      recommendations += `
✅ All tests passed successfully! Your ecommerce website is functioning correctly.

🎯 Next Steps:
   • Monitor performance regularly
   • Set up automated testing in CI/CD pipeline
   • Consider implementing checkout flow testing
   • Add product variants testing for comprehensive coverage

`;
    } else {
      recommendations += `
⚠️ ${failedTests} out of ${totalTests} tests failed. Action required.

🔧 Immediate Actions:
   • Review failed test details above
   • Check website functionality manually
   • Verify selectors are still valid
   • Update test configuration if needed

🛠️ Common Issues:
   • Website structure changes
   • Network connectivity problems
   • Authentication issues
   • Timeout configuration too low

`;
    }
    
    return recommendations;
  }

  /**
   * Generate report footer
   */
  generateFooter() {
    return `
═══════════════════════════════════════════════════════════════════════════════
📧 For support: Contact your development team
🔗 Documentation: Check project README.md
📊 Detailed reports: Check reports/html-report/index.html
═══════════════════════════════════════════════════════════════════════════════

`;
  }

  /**
   * Get test count by category
   */
  getTestCategoryCount(results, category) {
    const tests = this.getTestsByCategory(results, category);
    const passed = tests.filter(t => t.ok).length;
    const total = tests.length;
    return `${passed}/${total} ✅`;
  }

  /**
   * Get tests by category
   */
  getTestsByCategory(results, category) {
    const tests = [];
    
    results.suites?.forEach(suite => {
      if (suite.file?.includes(category)) {
        suite.suites?.forEach(testSuite => {
          testSuite.specs?.forEach(spec => {
            tests.push(spec);
          });
        });
      }
    });
    
    return tests;
  }

  /**
   * Save text report to file
   */
  async saveTextReport(report, filename = 'test-report.txt') {
    const reportsDir = path.resolve('./reports');
    const reportPath = path.join(reportsDir, filename);
    
    try {
      await fs.mkdir(reportsDir, { recursive: true });
      await fs.writeFile(reportPath, report, 'utf8');
      return reportPath;
    } catch (error) {
      console.error('Error saving text report:', error);
      throw error;
    }
  }
}

export default TextReporter;
