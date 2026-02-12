/**
 * Cron Scheduler Module
 * Handles automated report scheduling using node-cron
 */

const cron = require('node-cron');
const config = require('./config');
const { gatherReportData } = require('./data');
const { renderReport } = require('./email/render');
const { sendReport } = require('./email/sender');

/**
 * Execute the report generation and sending workflow
 */
async function generateAndSendReport() {
  console.log('\n========================================');
  console.log('Starting scheduled budget report...');
  console.log('========================================\n');

  try {
    // Step 1: Gather data
    console.log('[1/3] Gathering report data from Actual Budget...');
    const data = await gatherReportData();
    console.log('✓ Data gathered successfully\n');

    // Step 2: Render email
    console.log('[2/3] Rendering email...');
    const { html, text, subject } = renderReport(data);
    console.log('✓ Email rendered successfully\n');

    // Step 3: Send email
    console.log('[3/3] Sending email...');
    await sendReport(html, text, subject);
    console.log('✓ Report sent successfully\n');

    console.log('========================================');
    console.log('Scheduled report completed successfully!');
    console.log('========================================\n');

  } catch (error) {
    console.error('\n========================================');
    console.error('✗ Scheduled report failed!');
    console.error('========================================');
    console.error('Error:', error.message);
    if (error.stack) {
      console.error('\nStack trace:');
      console.error(error.stack);
    }
    console.error('\n');
  }
}

/**
 * Start the cron scheduler
 * @returns {Object} The cron task instance
 */
function startScheduler() {
  console.log('Starting cron scheduler...');
  console.log(`Schedule: ${config.schedule.cron}`);
  console.log(`Timezone: ${config.schedule.timezone}`);
  console.log(`Recipients: ${config.recipients.join(', ')}`);
  console.log();

  // Validate cron expression
  if (!cron.validate(config.schedule.cron)) {
    throw new Error(`Invalid cron expression: ${config.schedule.cron}`);
  }

  const task = cron.schedule(
    config.schedule.cron,
    generateAndSendReport,
    {
      scheduled: true,
      timezone: config.schedule.timezone,
    }
  );

  console.log('✓ Scheduler started successfully');
  console.log('  Waiting for next scheduled run...\n');

  return task;
}

module.exports = {
  startScheduler,
  generateAndSendReport,
};
