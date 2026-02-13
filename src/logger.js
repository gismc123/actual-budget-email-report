/**
 * Structured Logging Utility
 * Provides consistent, timestamped logging throughout the application
 */

/**
 * Format timestamp for log messages
 * @returns {string} Formatted timestamp
 */
function getTimestamp() {
  return new Date().toISOString();
}

/**
 * Log levels with visual indicators
 */
const levels = {
  INFO: '→',
  SUCCESS: '✓',
  ERROR: '✗',
  WARN: '⚠',
};

/**
 * Log an informational message
 * @param {string} message - The message to log
 * @param {Object} meta - Optional metadata to include
 */
function info(message, meta = null) {
  const timestamp = getTimestamp();
  const metaStr = meta ? ` ${JSON.stringify(meta)}` : '';
  console.log(`[${timestamp}] ${levels.INFO} ${message}${metaStr}`);
}

/**
 * Log a success message
 * @param {string} message - The message to log
 * @param {Object} meta - Optional metadata to include
 */
function success(message, meta = null) {
  const timestamp = getTimestamp();
  const metaStr = meta ? ` ${JSON.stringify(meta)}` : '';
  console.log(`[${timestamp}] ${levels.SUCCESS} ${message}${metaStr}`);
}

/**
 * Log an error message
 * @param {string} message - The message to log
 * @param {Error|Object} error - Optional error object or metadata
 */
function error(message, error = null) {
  const timestamp = getTimestamp();
  let errorStr = '';

  if (error) {
    if (error instanceof Error) {
      errorStr = ` Error: ${error.message}`;
      if (error.stack) {
        errorStr += `\n${error.stack}`;
      }
    } else {
      errorStr = ` ${JSON.stringify(error)}`;
    }
  }

  console.error(`[${timestamp}] ${levels.ERROR} ${message}${errorStr}`);
}

/**
 * Log a warning message
 * @param {string} message - The message to log
 * @param {Object} meta - Optional metadata to include
 */
function warn(message, meta = null) {
  const timestamp = getTimestamp();
  const metaStr = meta ? ` ${JSON.stringify(meta)}` : '';
  console.warn(`[${timestamp}] ${levels.WARN} ${message}${metaStr}`);
}

/**
 * Log the start of a major operation
 * @param {string} operation - Name of the operation
 */
function startOperation(operation) {
  console.log('');
  console.log(`[${'='.repeat(70)}]`);
  info(`Starting: ${operation}`);
  console.log(`[${'='.repeat(70)}]`);
}

/**
 * Log the completion of a major operation
 * @param {string} operation - Name of the operation
 * @param {number} durationMs - Duration in milliseconds
 */
function endOperation(operation, durationMs = null) {
  const durationStr = durationMs ? ` (${(durationMs / 1000).toFixed(2)}s)` : '';
  success(`Completed: ${operation}${durationStr}`);
  console.log(`[${'='.repeat(70)}]`);
  console.log('');
}

module.exports = {
  info,
  success,
  error,
  warn,
  startOperation,
  endOperation,
};
