/**
 * Cron Scheduler Module
 * Handles automated report scheduling using node-cron
 */

const cron = require('node-cron');
const config = require('./config');
const logger = require('./logger');
const { gatherReportData } = require('./data');
const { renderReport } = require('./email/render');
const { sendReport } = require('./email/sender');

/**
 * Execute the report generation and sending workflow
 */
async function generateAndSendReport() {
  const workflowStart = Date.now();

  logger.startOperation('Budget Report Generation');

  try {
    // Step 1: Gather data
    logger.info('[1/3] Gathering report data from Actual Budget...');
    const dataStart = Date.now();
    const data = await gatherReportData();
    const dataTime = Date.now() - dataStart;
    logger.success(`Data gathered successfully in ${(dataTime / 1000).toFixed(2)}s`);

    // Step 2: Render email
    logger.info('[2/3] Rendering email...');
    const renderStart = Date.now();
    const { html, text, subject } = renderReport(data);
    const renderTime = Date.now() - renderStart;
    logger.success(`Email rendered successfully in ${(renderTime / 1000).toFixed(2)}s`, {
      htmlSize: `${(html.length / 1024).toFixed(1)} KB`,
      textSize: `${(text.length / 1024).toFixed(1)} KB`
    });

    // Step 3: Send email
    logger.info('[3/3] Sending email...');
    const sendStart = Date.now();
    await sendReport(html, text, subject);
    const sendTime = Date.now() - sendStart;
    logger.success(`Report sent successfully in ${(sendTime / 1000).toFixed(2)}s`);

    const totalTime = Date.now() - workflowStart;
    logger.endOperation('Budget Report Generation', totalTime);

  } catch (error) {
    const totalTime = Date.now() - workflowStart;
    logger.error('Budget report generation failed', error);
    logger.endOperation(`Budget Report Generation (FAILED after ${(totalTime / 1000).toFixed(2)}s)`);
  }
}

/**
 * Start the cron scheduler
 * @returns {Object} The cron task instance
 */
function startScheduler() {
  logger.info('Starting cron scheduler...');
  logger.info(`Schedule: ${config.schedule.cron}`);
  logger.info(`Timezone: ${config.schedule.timezone}`);
  logger.info(`Recipients: ${config.recipients.join(', ')}`);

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

  logger.success('Scheduler started successfully');
  logger.info('Waiting for next scheduled run...');
  console.log(''); // Add blank line for readability

  return task;
}

module.exports = {
  startScheduler,
  generateAndSendReport,
};
