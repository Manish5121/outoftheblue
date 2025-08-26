/**
 * Global teardown for Playwright tests
 * Runs after all tests to clean up the testing environment
 */

async function globalTeardown() {
  console.log('🧹 Starting global teardown...');

  try {
    // Generate summary report
    await generateSummaryReport();

    // Clean up temporary files if needed
    await cleanupTemporaryFiles();

    // Archive old reports if configured
    await archiveOldReports();

    console.log('✅ Global teardown completed successfully');
  } catch (error) {
    console.error('❌ Global teardown failed:', error);
    // Don't throw - teardown failures shouldn't fail the test run
  }
}

/**
 * Generate a summary report of the test run
 */
async function generateSummaryReport() {
  const fs = await import('fs/promises');
  const path = await import('path');

  try {
    const reportsDir = path.resolve('./reports');
    const summaryPath = path.join(reportsDir, 'test-summary.json');

    const summary = {
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      nodeVersion: process.version,
      playwrightVersion: require('@playwright/test/package.json').version,
      testRun: {
        startTime: process.env.TEST_START_TIME || new Date().toISOString(),
        endTime: new Date().toISOString()
      }
    };

    await fs.writeFile(summaryPath, JSON.stringify(summary, null, 2));
    console.log('📊 Test summary generated');
  } catch (error) {
    console.warn('⚠️ Could not generate summary report:', error.message);
  }
}

/**
 * Clean up temporary files
 */
async function cleanupTemporaryFiles() {
  console.log('🗑️ Cleaning up temporary files...');
  // Add cleanup logic here if needed
}

/**
 * Archive old reports based on retention policy
 */
async function archiveOldReports() {
  try {
    const retentionDays = 30; // From TestConfig
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

    console.log(`📦 Archiving reports older than ${retentionDays} days`);
    // Implementation would go here when needed
    // const fs = await import('fs/promises');
    // const path = await import('path');
    // const reportsDir = path.resolve('./reports');
  } catch (error) {
    console.warn('⚠️ Could not archive old reports:', error.message);
  }
}

export default globalTeardown;
