#!/usr/bin/env node

/**
 * CLI Test Runner
 * Runs tests with user configuration and generates text reports
 */

import fs from 'fs/promises';
import path from 'path';
import { execSync } from 'child_process';
import TextReporter from './utils/text-reporter.js';

async function loadUserConfig() {
  try {
    // Try config folder first
    const configPath = path.join(process.cwd(), 'config', 'user-config.json');
    const configData = await fs.readFile(configPath, 'utf8');
    return JSON.parse(configData);
  } catch (error) {
    try {
      // Fallback to root directory
      const configPath = path.join(process.cwd(), 'user-config.json');
      const configData = await fs.readFile(configPath, 'utf8');
      return JSON.parse(configData);
    } catch (fallbackError) {
      console.log('❌ No user configuration found. Please run configuration first:');
      console.log('   npm run config');
      console.log('   or');
      console.log('   node cli-config.js');
      process.exit(1);
    }
  }
}

async function runTests(project = 'desktop') {
  console.log(`🚀 Running tests for ${project}...`);
  
  try {
    // Run tests first
    const command = `node node_modules/@playwright/test/cli.js test --project=${project}`;
    execSync(command, { stdio: 'inherit' });
    
    // Then read the JSON report file
    const reportPath = path.join(process.cwd(), 'reports', 'test-results.json');
    const reportData = await fs.readFile(reportPath, 'utf8');
    const results = JSON.parse(reportData);
    
    return results;
  } catch (error) {
    console.error('❌ Error running tests:', error.message);
    process.exit(1);
  }
}

async function generateTextReport(testResults, userConfig) {
  console.log('📊 Generating text report...');
  
  const reporter = new TextReporter();
  const report = await reporter.generateTextReport(testResults, userConfig);
  
  // Save report to file
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `test-report-${timestamp}.txt`;
  const reportPath = await reporter.saveTextReport(report, filename);
  
  return { report, reportPath };
}

async function runTestsWithConfig(userConfig, project = 'desktop') {
  console.log('🎯 Browser Test Automation Tool - Test Runner\n');
  
  // Validate project
  const validProjects = ['desktop', 'mobile', 'tablet', 'desktop-firefox'];
  if (!validProjects.includes(project)) {
    console.log('❌ Invalid project. Valid options: desktop, mobile, tablet, desktop-firefox');
    process.exit(1);
  }
  
  try {
    console.log(`✅ Configuration loaded:`);
    console.log(`   • Base URL: ${userConfig.website.baseUrl}`);
    console.log(`   • Product URLs: ${userConfig.website.productUrls.length}`);
    console.log(`   • Project: ${project}`);
    
    // Run tests
    const testResults = await runTests(project);
    
    // Generate text report
    const { report, reportPath } = await generateTextReport(testResults, userConfig);
    
    // Display results
    console.log('\n' + '='.repeat(80));
    console.log('📊 TEST RESULTS SUMMARY');
    console.log('='.repeat(80));
    
    const totalTests = testResults.stats?.expected || 0;
    const passedTests = testResults.stats?.expected - testResults.stats?.unexpected || 0;
    const failedTests = testResults.stats?.unexpected || 0;
    const duration = testResults.stats?.duration || 0;
    
    console.log(`🎯 Overall Results:`);
    console.log(`   • Total Tests: ${totalTests}`);
    console.log(`   • ✅ Passed: ${passedTests}`);
    console.log(`   • ❌ Failed: ${failedTests}`);
    console.log(`   • ⏱️ Duration: ${(duration / 1000).toFixed(1)} seconds`);
    console.log(`   • 📈 Success Rate: ${totalTests > 0 ? ((passedTests / totalTests) * 100).toFixed(1) : 0}%`);
    
    console.log('\n📁 Report Files:');
    console.log(`   • Text Report: ${reportPath}`);
    console.log(`   • HTML Report: reports/html-report/index.html`);
    console.log(`   • JSON Report: reports/test-results.json`);
    
    if (failedTests > 0) {
      console.log('\n⚠️ Some tests failed. Check the detailed report for more information.');
      process.exit(1);
    } else {
      console.log('\n✅ All tests passed successfully!');
    }
    
    return { testResults, reportPath };
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

async function main() {
  console.log('🎯 Browser Test Automation Tool - Test Runner\n');
  
  // Get command line arguments
  const args = process.argv.slice(2);
  const project = args[0] || 'desktop';
  
  try {
    // Load user configuration
    console.log('📋 Loading configuration...');
    const userConfig = await loadUserConfig();
    
    await runTestsWithConfig(userConfig, project);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

// Export for use by other modules
export { runTestsWithConfig };

// Run main function if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}
