/**
 * Email Sender Module
 * Handles SMTP email delivery via nodemailer
 */

const nodemailer = require('nodemailer');
const config = require('../config');
const logger = require('../logger');

/**
 * Create and configure the nodemailer transport
 */
function createTransport() {
  return nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.secure,
    auth: {
      user: config.smtp.user,
      pass: config.smtp.password,
    },
  });
}

/**
 * Sleep for a specified number of milliseconds
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise<void>}
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Send the budget report email with retry logic
 * @param {string} html - HTML email content
 * @param {string} text - Plain text fallback
 * @param {string} subject - Email subject line
 * @param {string[]} recipients - Array of recipient email addresses (optional, uses config if not provided)
 * @param {number} maxRetries - Maximum number of retry attempts (default: 3)
 * @returns {Promise<Object>} Nodemailer send result with messageId
 */
async function sendReport(html, text, subject, recipients = null, maxRetries = 3) {
  const transport = createTransport();

  const recipientList = recipients || config.recipients;

  if (!recipientList || recipientList.length === 0) {
    throw new Error('No recipients configured. Set EMAIL_RECIPIENTS in .env');
  }

  const mailOptions = {
    from: config.smtp.from,
    to: recipientList.join(', '),
    subject,
    text,
    html,
  };

  logger.info(`Sending email to: ${recipientList.join(', ')}`);

  let lastError;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const info = await transport.sendMail(mailOptions);
      logger.success(`Email sent successfully`, { messageId: info.messageId });
      return info;
    } catch (error) {
      lastError = error;

      if (attempt < maxRetries) {
        // Exponential backoff: 2s, 4s, 8s...
        const backoffMs = Math.pow(2, attempt) * 1000;
        logger.error(`Email send attempt ${attempt}/${maxRetries} failed: ${error.message}`);
        logger.info(`Retrying in ${backoffMs / 1000}s...`);
        await sleep(backoffMs);
      } else {
        logger.error(`Email send failed after ${maxRetries} attempts`, error);
      }
    }
  }

  throw lastError;
}

/**
 * Resolve recipient shortcuts or email addresses
 * Supports both direct email addresses and shortcuts defined in config
 * @param {string} recipientArg - Comma-separated emails or shortcuts
 * @returns {string[]} Array of email addresses
 */
function resolveRecipients(recipientArg) {
  const inputs = recipientArg.split(',').map(s => s.trim());
  const emails = [];

  for (const input of inputs) {
    // Check if it's an email address (contains @)
    if (input.includes('@')) {
      emails.push(input);
    } else {
      // Treat as a shortcut - look up in config
      const shortcut = input.toLowerCase();
      const email = config.recipientShortcuts[shortcut];

      if (email) {
        emails.push(email);
      } else {
        const available = Object.keys(config.recipientShortcuts).join(', ') || 'none configured';
        throw new Error(
          `Unknown recipient shortcut: "${input}". ` +
          `Available shortcuts: ${available}. ` +
          `Or use a direct email address.`
        );
      }
    }
  }

  return emails;
}

module.exports = {
  sendReport,
  resolveRecipients,
};
