/**
 * Email Formatting Utilities
 * Formats data for display in HTML emails
 */

/**
 * Formats an integer amount (in cents) to currency string
 * @param {number} cents - Amount in cents
 * @returns {string} Formatted currency (e.g., "$1,234.56")
 */
function formatCurrency(cents) {
  const dollars = cents / 100;
  const isNegative = dollars < 0;
  const formatted = Math.abs(dollars).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return isNegative ? `-$${formatted}` : `$${formatted}`;
}

/**
 * Formats a month key (YYYY-MM) to a readable month name
 * @param {string} monthKey - Month in format YYYY-MM
 * @returns {string} Month name (e.g., "January 2026")
 */
function formatMonth(monthKey) {
  const [year, month] = monthKey.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

/**
 * Formats a month key (YYYY-MM) to a short month name
 * @param {string} monthKey - Month in format YYYY-MM
 * @returns {string} Short month name (e.g., "Jan '26")
 */
function formatMonthShort(monthKey) {
  const [year, month] = monthKey.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1, 1);
  const monthName = date.toLocaleDateString('en-US', { month: 'short' });
  const yearShort = year.substring(2);
  return `${monthName} '${yearShort}`;
}

/**
 * Formats the current date for the report header
 * @returns {string} Formatted date (e.g., "Tuesday, February 12, 2026")
 */
function formatReportDate() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'America/New_York'
  });
}

/**
 * Formats the current day of week and date for the email subject
 * @returns {string} Formatted date (e.g., "Tue, Feb 12")
 */
function formatSubjectDate() {
  const date = new Date();
  const dayOfWeek = date.toLocaleDateString('en-US', {
    weekday: 'short',
    timeZone: 'America/New_York'
  });
  const month = date.toLocaleDateString('en-US', {
    month: 'short',
    timeZone: 'America/New_York'
  });
  const day = date.getDate();
  return `${dayOfWeek}, ${month} ${day}`;
}

/**
 * Formats a date string (YYYY-MM-DD) to a readable format
 * @param {string} dateStr - Date string in format YYYY-MM-DD
 * @returns {string} Formatted date (e.g., "Feb 12, 2026")
 */
function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  const [year, month, day] = dateStr.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

/**
 * Formats a percentage
 * @param {number} percent - Percentage value (0-100+)
 * @param {number} decimals - Number of decimal places (default: 1)
 * @returns {string} Formatted percentage (e.g., "75.5%")
 */
function formatPercent(percent, decimals = 1) {
  return `${percent.toFixed(decimals)}%`;
}

/**
 * Gets color for a budget percentage
 * @param {number} percent - Percentage of budget used
 * @returns {string} HTML color code
 */
function getBudgetColor(percent) {
  if (percent >= 95) return '#dc2626'; // red-600
  if (percent >= 80) return '#f59e0b'; // amber-500
  return '#16a34a'; // green-600
}

/**
 * Gets color for positive/negative amounts
 * @param {number} amount - Amount in cents
 * @returns {string} HTML color code
 */
function getAmountColor(amount) {
  return amount >= 0 ? '#16a34a' : '#dc2626';
}

/**
 * Generates trend indicator with arrow and color
 * @param {number} current - Current month value
 * @param {number} previous - Previous month value
 * @returns {string} HTML string with colored arrow
 */
function getTrendIndicator(current, previous) {
  if (previous === 0) return '<span style="color: #6b7280;">—</span>';

  const change = current - previous;
  const percentChange = (change / Math.abs(previous)) * 100;

  if (Math.abs(percentChange) < 1) {
    return '<span style="color: #6b7280;">→</span>';
  }

  if (change > 0) {
    return `<span style="color: #16a34a;">↑ ${formatPercent(percentChange, 0)}</span>`;
  } else {
    return `<span style="color: #dc2626;">↓ ${formatPercent(Math.abs(percentChange), 0)}</span>`;
  }
}

/**
 * Generates spending trend indicator (down is good)
 * @param {number} current - Current month value
 * @param {number} previous - Previous month value
 * @returns {string} HTML string with colored arrow
 */
function getSpendingTrendIndicator(current, previous) {
  if (previous === 0) return '<span style="color: #6b7280;">—</span>';

  const change = current - previous;
  const percentChange = (change / Math.abs(previous)) * 100;

  if (Math.abs(percentChange) < 1) {
    return '<span style="color: #6b7280;">→</span>';
  }

  // For spending, down is good (green), up is bad (red)
  if (change > 0) {
    return `<span style="color: #dc2626;">↑ ${formatPercent(percentChange, 0)}</span>`;
  } else {
    return `<span style="color: #16a34a;">↓ ${formatPercent(Math.abs(percentChange), 0)}</span>`;
  }
}

/**
 * Generates an HTML progress bar
 * @param {number} percent - Percentage filled (0-100+)
 * @param {string} color - Color of the bar
 * @returns {string} HTML string for progress bar
 */
function generateProgressBar(percent, color) {
  const width = Math.min(percent, 100);
  return `
    <div style="width: 100%; background-color: #e5e7eb; border-radius: 4px; height: 20px; overflow: hidden;">
      <div style="width: ${width}%; background-color: ${color}; height: 100%; transition: width 0.3s;"></div>
    </div>
  `;
}

/**
 * Formats a timestamp for the email footer
 * @returns {string} Formatted timestamp
 */
function formatTimestamp() {
  return new Date().toLocaleString('en-US', {
    timeZone: 'America/New_York',
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short'
  });
}

module.exports = {
  formatCurrency,
  formatMonth,
  formatMonthShort,
  formatReportDate,
  formatSubjectDate,
  formatDate,
  formatPercent,
  getBudgetColor,
  getAmountColor,
  getTrendIndicator,
  getSpendingTrendIndicator,
  generateProgressBar,
  formatTimestamp
};
