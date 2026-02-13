#!/usr/bin/env node
/**
 * Budget Report Email - Main Entry Point
 * Supports both scheduled execution and manual triggering via CLI
 */

const { startScheduler, generateAndSendReport } = require('./scheduler');
const { gatherReportData } = require('./data');
const { renderReport } = require('./email/render');
const { sendReport, resolveRecipients } = require('./email/sender');
const config = require('./config');
const logger = require('./logger');

/**
 * Parse command line arguments
 */
function parseArgs() {
  const args = process.argv.slice(2);
  const flags = {
    now: false,
    to: null,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg === '--now') {
      flags.now = true;
    } else if (arg === '--to') {
      // Next argument should be the recipient(s)
      if (i + 1 < args.length) {
        flags.to = args[i + 1];
        i++; // Skip next arg since we consumed it
      } else {
        console.error('Error: --to flag requires a value (email addresses or shortcuts)');
        process.exit(1);
      }
    } else if (arg === '--help' || arg === '-h') {
      showHelp();
      process.exit(0);
    } else {
      console.error(`Unknown argument: ${arg}`);
      console.error('Run with --help for usage information');
      process.exit(1);
    }
  }

  return flags;
}

/**
 * Display help information
 */
function showHelp() {
  console.log(`
Budget Report Email - Automated financial reporting from Actual Budget

USAGE:
  node src/index.js [OPTIONS]

OPTIONS:
  (no options)     Start the scheduler (runs reports on configured schedule)
  --now            Send a report immediately (one-time, then exit)
  --to <emails>    Send to specific recipients (requires --now)
                   Can use email addresses or configured shortcuts
                   Examples:
                     --to user@example.com
                     --to user1@example.com,user2@example.com
                     --to shortcut1,shortcut2
  --help, -h       Show this help message

EXAMPLES:
  # Start the scheduler
  node src/index.js

  # Send a report now to all configured recipients
  node src/index.js --now

  # Send a report to a specific email address
  node src/index.js --now --to user@example.com

  # Send a report using shortcuts (if configured in RECIPIENT_SHORTCUTS)
  node src/index.js --now --to alice,bob

CONFIGURATION:
  All configuration is done via the .env file. See .env.example for details.

`);
}

/**
 * Send a report immediately (manual trigger)
 */
async function sendNow(recipientArg = null) {
  const workflowStart = Date.now();

  logger.startOperation('Manual Report Trigger');

  try {
    // Step 1: Determine recipients
    let recipients = null;
    if (recipientArg) {
      logger.info('Resolving recipients...');
      recipients = resolveRecipients(recipientArg);
      logger.success(`Sending to: ${recipients.join(', ')}`);
    } else {
      logger.info(`Using default recipients: ${config.recipients.join(', ')}`);
    }

    // Step 2: Gather data
    logger.info('[1/3] Gathering report data from Actual Budget...');
    const dataStart = Date.now();
    const data = await gatherReportData();
    const dataTime = Date.now() - dataStart;
    logger.success(`Data gathered successfully in ${(dataTime / 1000).toFixed(2)}s`);

    // Step 3: Render email
    logger.info('[2/3] Rendering email...');
    const renderStart = Date.now();
    const { html, text, subject } = renderReport(data);
    const renderTime = Date.now() - renderStart;
    logger.success(`Email rendered successfully in ${(renderTime / 1000).toFixed(2)}s`);

    // Step 4: Send email
    logger.info('[3/3] Sending email...');
    const sendStart = Date.now();
    await sendReport(html, text, subject, recipients);
    const sendTime = Date.now() - sendStart;
    logger.success(`Report sent successfully in ${(sendTime / 1000).toFixed(2)}s`);

    const totalTime = Date.now() - workflowStart;
    logger.endOperation('Manual Report Trigger', totalTime);

    process.exit(0);

  } catch (error) {
    const totalTime = Date.now() - workflowStart;
    logger.error('Manual report generation failed', error);
    logger.endOperation(`Manual Report Trigger (FAILED after ${(totalTime / 1000).toFixed(2)}s)`);
    process.exit(1);
  }
}

/**
 * Main entry point
 */
async function main() {
  console.log('Budget Report Email');
  console.log('===================\n');

  const flags = parseArgs();

  // Manual trigger mode
  if (flags.now) {
    await sendNow(flags.to);
    return;
  }

  // Scheduled mode
  logger.info('Mode: Scheduled execution');
  console.log(); // Blank line for readability

  try {
    const task = startScheduler();

    // Graceful shutdown handlers
    process.on('SIGTERM', () => {
      logger.warn('Received SIGTERM signal, shutting down gracefully...');
      task.stop();
      process.exit(0);
    });

    process.on('SIGINT', () => {
      logger.warn('Received SIGINT signal, shutting down gracefully...');
      task.stop();
      process.exit(0);
    });

    // Keep process alive
    process.stdin.resume();

  } catch (error) {
    logger.error('Failed to start scheduler', error);
    process.exit(1);
  }
}

// Run main function
main();
