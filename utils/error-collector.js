/**
 * Error Collector Utility
 * Simple and effective error detection for ecommerce browser testing
 */

import { TestConfig } from '../config/test-config.js';

export class ErrorCollector {
  constructor() {
    this.errors = [];
    this.warnings = [];
    this.networkFailures = [];
    this.consoleMessages = [];
  }

  /**
   * Set up error listeners on a page
   * @param {Page} page - Playwright page object
   */
  async setupErrorListeners(page) {
    // Listen for console messages
    page.on('console', (msg) => {
      this.handleConsoleMessage(msg);
    });

    // Listen for page errors (uncaught exceptions)
    page.on('pageerror', (error) => {
      this.handlePageError(error);
    });

    // Listen for network responses to catch failures
    page.on('response', (response) => {
      this.handleNetworkResponse(response);
    });

    // Listen for request failures
    page.on('requestfailed', (request) => {
      this.handleRequestFailure(request);
    });
  }

  /**
   * Handle console messages and categorize them
   * @param {ConsoleMessage} msg - Console message from browser
   */
  handleConsoleMessage(msg) {
    const message = {
      type: msg.type(),
      text: msg.text(),
      location: msg.location(),
      timestamp: new Date().toISOString()
    };

    // Store based on configuration
    const config = TestConfig.errorDetection.consoleMessageTypes;

    if (msg.type() === 'error' && config.error) {
      this.errors.push({
        ...message,
        severity: TestConfig.errorDetection.severityLevels.CRITICAL,
        category: 'console'
      });
    } else if (msg.type() === 'warning' && config.warning) {
      this.warnings.push({
        ...message,
        severity: TestConfig.errorDetection.severityLevels.WARNING,
        category: 'console'
      });
    } else if (
      (msg.type() === 'info' && config.info) ||
      (msg.type() === 'debug' && config.debug)
    ) {
      this.consoleMessages.push(message);
    }
  }

  /**
   * Handle page errors (JavaScript exceptions)
   * @param {Error} error - JavaScript error object
   */
  handlePageError(error) {
    this.errors.push({
      type: 'javascript',
      message: error.message,
      stack: error.stack,
      severity: TestConfig.errorDetection.severityLevels.CRITICAL,
      category: 'exception',
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Handle network responses and detect failures
   * @param {Response} response - Network response object
   */
  handleNetworkResponse(response) {
    const status = response.status();
    const url = response.url();
    const config = TestConfig.errorDetection.httpStatusCodes;

    // Check if it's a failure status code
    if (
      config.clientError.includes(status) ||
      config.serverError.includes(status)
    ) {
      const severity = config.serverError.includes(status)
        ? TestConfig.errorDetection.severityLevels.CRITICAL
        : TestConfig.errorDetection.severityLevels.WARNING;

      this.networkFailures.push({
        url,
        status,
        statusText: response.statusText(),
        severity,
        category: 'network',
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Handle request failures (network-level failures)
   * @param {Request} request - Failed request object
   */
  handleRequestFailure(request) {
    this.networkFailures.push({
      url: request.url(),
      method: request.method(),
      failure: request.failure()?.errorText || 'Unknown network failure',
      severity: TestConfig.errorDetection.severityLevels.CRITICAL,
      category: 'network-failure',
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Get all errors collected
   * @returns {Array} All errors found
   */
  getErrors() {
    return this.errors;
  }

  /**
   * Get all warnings collected
   * @returns {Array} All warnings found
   */
  getWarnings() {
    return this.warnings;
  }

  /**
   * Get all network failures
   * @returns {Array} All network failures found
   */
  getNetworkFailures() {
    return this.networkFailures;
  }

  /**
   * Get summary of all issues found
   * @returns {Object} Summary of errors, warnings, and network failures
   */
  getSummary() {
    return {
      totalErrors: this.errors.length,
      totalWarnings: this.warnings.length,
      totalNetworkFailures: this.networkFailures.length,
      criticalIssues: this.errors.filter(
        (e) => e.severity === TestConfig.errorDetection.severityLevels.CRITICAL
      ).length,
      hasIssues: this.errors.length > 0 || this.networkFailures.length > 0
    };
  }

  /**
   * Check if there are any critical issues
   * @returns {boolean} True if critical issues found
   */
  hasCriticalIssues() {
    return (
      this.errors.some(
        (e) => e.severity === TestConfig.errorDetection.severityLevels.CRITICAL
      ) ||
      this.networkFailures.some(
        (n) => n.severity === TestConfig.errorDetection.severityLevels.CRITICAL
      )
    );
  }

  /**
   * Clear all collected errors (useful for multiple test runs)
   */
  clearAll() {
    this.errors.length = 0;
    this.warnings.length = 0;
    this.networkFailures.length = 0;
    this.consoleMessages.length = 0;
  }

  /**
   * Generate a detailed error report
   * @returns {Object} Detailed report of all issues
   */
  generateReport() {
    return {
      summary: this.getSummary(),
      errors: this.errors,
      warnings: this.warnings,
      networkFailures: this.networkFailures,
      generatedAt: new Date().toISOString()
    };
  }
}

export default ErrorCollector;
