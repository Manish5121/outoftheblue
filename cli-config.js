#!/usr/bin/env node

import fs from 'fs';
import readline from 'readline';
import path from 'path';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function ask(question, defaultValue = '') {
  const prompt = defaultValue ? `${question} (default: ${defaultValue}): ` : `${question}: `;
  return new Promise(resolve => rl.question(prompt, answer => resolve(answer || defaultValue)));
}

function validateUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

const main = async () => {
  console.log('🚀 Browser Test Automation Tool - Configuration Setup\n');
  console.log('This tool will help you configure your ecommerce website testing.\n');

  // Website Configuration
  console.log('📋 WEBSITE CONFIGURATION');
  console.log('========================\n');

  let baseUrl;
  do {
    baseUrl = await ask('Target website URL (base domain)', 'https://shop.app');
    if (!validateUrl(baseUrl)) {
      console.log('❌ Invalid URL format. Please enter a valid URL (e.g., https://example.com)');
    }
  } while (!validateUrl(baseUrl));

  let productUrlsRaw;
  do {
    productUrlsRaw = await ask('List of product page URLs (comma separated)', 'https://shop.app/products/92058288145?variantId=714230464529');
    const urls = productUrlsRaw.split(',').map(u => u.trim()).filter(Boolean);
    const validUrls = urls.filter(url => validateUrl(url));
    if (validUrls.length === 0) {
      console.log('❌ No valid URLs provided. Please enter at least one valid product URL.');
    } else {
      productUrlsRaw = validUrls.join(', ');
      break;
    }
  } while (true);

  const productUrls = productUrlsRaw.split(',').map(u => u.trim()).filter(Boolean);

  console.log('\n🔐 AUTHENTICATION (Optional)');
  console.log('===========================\n');
  
  const username = await ask('Authentication username (leave blank if not required)');
  const password = username ? await ask('Authentication password (will be hidden)') : '';

  console.log('\n🍪 CUSTOM HEADERS & COOKIES (Optional)');
  console.log('=====================================\n');

  const headersRaw = await ask('Custom headers (JSON format, e.g., {"User-Agent": "Custom"}, leave blank if none)');
  let headers = {};
  if (headersRaw) {
    try {
      headers = JSON.parse(headersRaw);
    } catch (error) {
      console.log('⚠️ Invalid JSON format for headers. Using empty headers.');
    }
  }

  const cookiesRaw = await ask('Custom cookies (JSON array format, e.g., [{"name": "session", "value": "abc"}], leave blank if none)');
  let cookies = [];
  if (cookiesRaw) {
    try {
      cookies = JSON.parse(cookiesRaw);
    } catch (error) {
      console.log('⚠️ Invalid JSON format for cookies. Using empty cookies.');
    }
  }

  // Test Configuration
  console.log('\n⚙️ TEST CONFIGURATION');
  console.log('====================\n');

  const navigationTimeout = await ask('Navigation timeout (milliseconds)', '30000');
  const selectorTimeout = await ask('Selector timeout (milliseconds)', '10000');
  const retries = await ask('Retry attempts for flaky tests', '2');
  const intervals = await ask('Test execution intervals (cron format or milliseconds, leave blank for manual)', '');
  
  console.log('\n🚨 ERROR TOLERANCE');
  console.log('==================\n');
  
  const maxWarnings = await ask('Maximum warnings before test fails', '10');
  const maxNetworkFailures = await ask('Maximum network failures before test fails', '5');
  const maxCriticalErrors = await ask('Maximum critical errors before test fails', '0');

  const config = {
    website: {
      baseUrl,
      productUrls,
      auth: username ? { username, password } : undefined,
      headers,
      cookies
    },
    test: {
      timeouts: {
        navigation: Number(navigationTimeout) || 30000,
        selector: Number(selectorTimeout) || 10000,
        action: 10000,
        test: 60000,
        assertion: 5000,
        imageLoad: 15000,
        networkRequest: 10000
      },
      retries: Number(retries) || 2,
      intervals: intervals || undefined,
      errorTolerance: {
        maxWarnings: Number(maxWarnings) || 10,
        maxNetworkFailures: Number(maxNetworkFailures) || 5,
        maxCriticalErrors: Number(maxCriticalErrors) || 0
      }
    }
  };

  // Create config directory if it doesn't exist
  const configDir = path.join(process.cwd(), 'config');
  if (!fs.existsSync(configDir)) {
    fs.mkdirSync(configDir, { recursive: true });
  }
  
  const outPath = path.join(configDir, 'user-config.json');
  fs.writeFileSync(outPath, JSON.stringify(config, null, 2));
  
  console.log('\n✅ CONFIGURATION SAVED');
  console.log('=====================\n');
  console.log(`📁 Config file: ${outPath}`);
  console.log(`🌐 Base URL: ${baseUrl}`);
  console.log(`📦 Product URLs: ${productUrls.length} configured`);
  console.log(`🔐 Authentication: ${username ? 'Enabled' : 'Disabled'}`);
  console.log(`⚙️ Timeouts: Navigation=${config.test.timeouts.navigation}ms, Selector=${config.test.timeouts.selector}ms`);
  console.log(`🔄 Retries: ${config.test.retries}`);
  console.log(`🚨 Error Tolerance: Warnings=${config.test.errorTolerance.maxWarnings}, Network Failures=${config.test.errorTolerance.maxNetworkFailures}`);
  
  // Ask if user wants to run tests immediately
  const runTests = await ask('Would you like to run tests now? (y/n)', 'y');
  
  if (runTests.toLowerCase() === 'y' || runTests.toLowerCase() === 'yes') {
    console.log('\n🚀 Starting tests...');
    rl.close();
    
    // Import and run the test runner
    const { runTestsWithConfig } = await import('./cli-run.js');
    await runTestsWithConfig(config, 'desktop');
  } else {
    console.log('\n🎯 NEXT STEPS:');
    console.log('1. Run tests: npm run test:desktop');
    console.log('2. View reports: npm run report');
    console.log('3. Generate text report: npm run report:text');
    console.log('4. Run with config: npm run run:desktop');
  }
  
  rl.close();
};

main().catch(console.error);
