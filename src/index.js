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
  console.log('\n========================================');
  console.log('Manual Report Trigger');
  console.log('========================================\n');

  try {
    // Step 1: Determine recipients
    let recipients = null;
    if (recipientArg) {
      console.log('Resolving recipients...');
      recipients = resolveRecipients(recipientArg);
      console.log(`✓ Sending to: ${recipients.join(', ')}\n`);
    } else {
      console.log(`Using default recipients: ${config.recipients.join(', ')}\n`);
    }

    // Step 2: Gather data
    console.log('[1/3] Gathering report data from Actual Budget...');
    const data = await gatherReportData();
    console.log('✓ Data gathered successfully\n');

    // Step 3: Render email
    console.log('[2/3] Rendering email...');
    const { html, text, subject } = renderReport(data);
    console.log('✓ Email rendered successfully\n');

    // Step 4: Send email
    console.log('[3/3] Sending email...');
    await sendReport(html, text, subject, recipients);
    console.log('✓ Report sent successfully\n');

    console.log('========================================');
    console.log('Manual report completed successfully!');
    console.log('========================================\n');

    process.exit(0);

  } catch (error) {
    console.error('\n========================================');
    console.error('✗ Manual report failed!');
    console.error('========================================');
    console.error('Error:', error.message);
    if (error.stack) {
      console.error('\nStack trace:');
      console.error(error.stack);
    }
    console.error('\n');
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
  console.log('Mode: Scheduled execution');
  console.log();

  try {
    const task = startScheduler();

    // Graceful shutdown handlers
    process.on('SIGTERM', () => {
      console.log('\nReceived SIGTERM signal, shutting down gracefully...');
      task.stop();
      process.exit(0);
    });

    process.on('SIGINT', () => {
      console.log('\nReceived SIGINT signal, shutting down gracefully...');
      task.stop();
      process.exit(0);
    });

    // Keep process alive
    process.stdin.resume();

  } catch (error) {
    console.error('Failed to start scheduler:', error.message);
    process.exit(1);
  }
}

// Run main function
main();
