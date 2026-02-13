/**
 * HTML Email Template
 * Generates the complete HTML structure for the budget report email
 */

const {
  formatCurrency,
  formatMonth,
  formatMonthShort,
  formatReportDate,
  formatDate,
  formatPercent,
  getBudgetColor,
  getAmountColor,
  getTrendIndicator,
  getSpendingTrendIndicator,
  generateProgressBar,
  formatTimestamp
} = require('./formatters');
const config = require('../config');

/**
 * Base email styles (table-based layout for email client compatibility)
 */
const styles = {
  body: 'margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; background-color: #f3f4f6;',
  container: 'max-width: 700px; margin: 0 auto; background-color: #ffffff;',
  header: 'background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: #ffffff; padding: 32px 24px; text-align: center;',
  headerTitle: 'margin: 0 0 8px 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;',
  headerDate: 'margin: 0 0 16px 0; font-size: 14px; opacity: 0.9;',
  greeting: 'margin: 0; font-size: 18px; font-weight: 500;',
  section: 'padding: 24px;',
  sectionTitle: 'margin: 0 0 16px 0; font-size: 20px; font-weight: 700; color: #111827; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px;',
  table: 'width: 100%; border-collapse: collapse; margin-top: 12px;',
  th: 'text-align: left; padding: 12px; background-color: #f9fafb; border-bottom: 2px solid #e5e7eb; font-weight: 600; color: #374151; font-size: 14px;',
  thRight: 'text-align: right; padding: 12px; background-color: #f9fafb; border-bottom: 2px solid #e5e7eb; font-weight: 600; color: #374151; font-size: 14px;',
  td: 'padding: 12px; border-bottom: 1px solid #f3f4f6; font-size: 14px; color: #4b5563;',
  tdRight: 'padding: 12px; border-bottom: 1px solid #f3f4f6; font-size: 14px; color: #4b5563; text-align: right; font-weight: 500;',
  tdBold: 'padding: 12px; border-bottom: 1px solid #f3f4f6; font-size: 14px; color: #111827; font-weight: 600;',
  totalRow: 'background-color: #f9fafb; border-top: 2px solid #e5e7eb;',
  summaryBox: 'background-color: #f0f9ff; border-left: 4px solid #3b82f6; padding: 16px; margin: 16px 0; border-radius: 4px;',
  summaryItem: 'display: flex; justify-content: space-between; margin: 8px 0; font-size: 15px;',
  summaryLabel: 'color: #374151; font-weight: 500;',
  summaryValue: 'color: #111827; font-weight: 700; font-size: 16px;',
  verdict: 'margin-top: 12px; padding: 12px; border-radius: 4px; text-align: center; font-weight: 600; font-size: 15px;',
  footer: 'background-color: #f9fafb; padding: 24px; text-align: center; border-top: 1px solid #e5e7eb;',
  footerText: 'margin: 4px 0; font-size: 13px; color: #6b7280;',
  divider: 'height: 1px; background-color: #e5e7eb; margin: 0;'
};

/**
 * Generates the header section
 */
function renderHeader() {
  const greetingName = config.greetingName || 'there';
  const actualBudgetUrl = process.env.ACTUAL_BUDGET_URL || 'https://actualbudget.nexmolab.us/budget';

  return `
    <div style="${styles.header}">
      <h1 style="${styles.headerTitle}">Budget Report</h1>
      <p style="${styles.headerDate}">${formatReportDate()}</p>
      <p style="${styles.greeting}">Good morning, ${greetingName}</p>
      <p style="margin: 16px 0 0 0;">
        <a href="${actualBudgetUrl}" style="display: inline-block; background-color: rgba(255, 255, 255, 0.2); color: #ffffff; text-decoration: none; padding: 10px 24px; border-radius: 6px; font-weight: 600; font-size: 14px; border: 1px solid rgba(255, 255, 255, 0.3); transition: background-color 0.2s;" target="_blank">
          📊 Open Actual Budget
        </a>
      </p>
    </div>
  `;
}

/**
 * Generates the account balances section
 */
function renderAccountBalances(accountsData) {
  const { accounts, netWorth } = accountsData;

  const accountRows = accounts
    .filter(acc => !acc.closed && !acc.offbudget)
    .map(acc => {
      const color = getAmountColor(acc.balance);

      // Format last transaction info
      let lastTxnInfo = '<span style="color: #9ca3af; font-size: 12px;">No transactions</span>';
      if (acc.lastTransaction) {
        const txn = acc.lastTransaction;
        const txnDate = formatDate(txn.date);
        const txnAmount = formatCurrency(txn.amount);
        const txnColor = getAmountColor(txn.amount);
        lastTxnInfo = `
          <div style="font-size: 12px; color: #6b7280; line-height: 1.4;">
            <div style="margin-bottom: 2px;">${txn.description}</div>
            <div style="color: #9ca3af;">${txnDate} • <span style="color: ${txnColor};">${txnAmount}</span></div>
          </div>
        `;
      }

      return `
        <tr>
          <td style="${styles.td}">${acc.name}</td>
          <td style="${styles.td}">${lastTxnInfo}</td>
          <td style="${styles.tdRight}; color: ${color}; font-weight: 600;">${formatCurrency(acc.balance)}</td>
        </tr>
      `;
    })
    .join('');

  const netWorthColor = getAmountColor(netWorth);

  return `
    <div style="${styles.section}">
      <h2 style="${styles.sectionTitle}">💰 Account Balances</h2>
      <table style="${styles.table}">
        <thead>
          <tr>
            <th style="${styles.th}">Account</th>
            <th style="${styles.th}">Last Transaction</th>
            <th style="${styles.thRight}">Balance</th>
          </tr>
        </thead>
        <tbody>
          ${accountRows}
          <tr style="${styles.totalRow}">
            <td style="${styles.tdBold}" colspan="2">Net Worth</td>
            <td style="${styles.tdRight}; color: ${netWorthColor}; font-weight: 700; font-size: 16px;">${formatCurrency(netWorth)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `;
}

/**
 * Generates the budget summary section
 */
function renderBudgetSummary(budgetData) {
  const { month, totalBudgeted, totalSpent, remaining, percentUsed, verdict } = budgetData;

  const color = getBudgetColor(percentUsed);
  const progressBar = generateProgressBar(percentUsed, color);

  let verdictStyle = `${styles.verdict}; background-color: `;
  let verdictText = '';

  if (verdict === 'On track') {
    verdictStyle += '#dcfce7; color: #166534;';
    verdictText = '✓ On track';
  } else if (verdict === 'Caution') {
    verdictStyle += '#fef3c7; color: #92400e;';
    verdictText = '⚠ Caution — approaching budget limit';
  } else {
    verdictStyle += '#fee2e2; color: #991b1b;';
    verdictText = '⚠ Over budget';
  }

  const spentColor = percentUsed > 100 ? '#dc2626' : '#374151';
  const remainingColor = remaining < 0 ? '#dc2626' : '#16a34a';

  return `
    <div style="${styles.section}; background-color: #fafafa;">
      <h2 style="${styles.sectionTitle}">📊 Budget Summary — ${formatMonth(month)}</h2>

      <table style="${styles.table}; margin-bottom: 16px;">
        <tr>
          <td style="${styles.td}">Total Budgeted</td>
          <td style="${styles.tdRight}; font-weight: 600;">${formatCurrency(totalBudgeted)}</td>
        </tr>
        <tr>
          <td style="${styles.td}">Total Spent</td>
          <td style="${styles.tdRight}; color: ${spentColor}; font-weight: 600;">${formatCurrency(totalSpent)}</td>
        </tr>
        <tr style="${styles.totalRow}">
          <td style="${styles.tdBold}">Remaining</td>
          <td style="${styles.tdRight}; color: ${remainingColor}; font-weight: 700; font-size: 16px;">${formatCurrency(remaining)}</td>
        </tr>
      </table>

      <div style="margin: 16px 0;">
        <div style="margin-bottom: 8px; font-size: 13px; color: #6b7280; font-weight: 500;">
          Budget Progress: ${formatPercent(percentUsed)}
        </div>
        ${progressBar}
      </div>

      <div style="${verdictStyle}">
        ${verdictText}
      </div>
    </div>
  `;
}

/**
 * Generates the income summary section
 */
function renderIncome(incomeData) {
  const { months } = incomeData;

  const rows = months.map((m, idx) => {
    const trend = idx > 0 ? getTrendIndicator(m.total, months[idx - 1].total) : '';
    const isCurrent = idx === months.length - 1;
    const style = isCurrent ? `${styles.td}; background-color: #eff6ff;` : styles.td;
    const styleRight = isCurrent ? `${styles.tdRight}; background-color: #eff6ff;` : styles.tdRight;

    return `
      <tr>
        <td style="${style}">${formatMonthShort(m.month)}${isCurrent ? ' (MTD)' : ''}</td>
        <td style="${styleRight}">${formatCurrency(m.total)}</td>
        <td style="${styles.tdRight}">${trend}</td>
      </tr>
    `;
  }).join('');

  return `
    <div style="${styles.section}">
      <h2 style="${styles.sectionTitle}">📈 Income — Rolling 3-Month Summary</h2>
      <table style="${styles.table}">
        <thead>
          <tr>
            <th style="${styles.th}">Month</th>
            <th style="${styles.thRight}">Total Income</th>
            <th style="${styles.thRight}">Trend</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    </div>
  `;
}

/**
 * Generates the spending summary section
 */
function renderSpending(spendingData) {
  const { months } = spendingData;

  const rows = months.map((m, idx) => {
    const trend = idx > 0 ? getSpendingTrendIndicator(m.total, months[idx - 1].total) : '';
    const isCurrent = idx === months.length - 1;
    const style = isCurrent ? `${styles.td}; background-color: #eff6ff;` : styles.td;
    const styleRight = isCurrent ? `${styles.tdRight}; background-color: #eff6ff;` : styles.tdRight;

    return `
      <tr>
        <td style="${style}">${formatMonthShort(m.month)}${isCurrent ? ' (MTD)' : ''}</td>
        <td style="${styleRight}">${formatCurrency(m.total)}</td>
        <td style="${styles.tdRight}">${trend}</td>
      </tr>
    `;
  }).join('');

  return `
    <div style="${styles.section}; background-color: #fafafa;">
      <h2 style="${styles.sectionTitle}">💳 Total Spending — Rolling 3-Month Summary</h2>
      <table style="${styles.table}">
        <thead>
          <tr>
            <th style="${styles.th}">Month</th>
            <th style="${styles.thRight}">Total Spent</th>
            <th style="${styles.thRight}">Trend</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    </div>
  `;
}

/**
 * Generates the discretionary spending section
 */
function renderDiscretionary(discretionaryData) {
  const { monthlyTotals, currentMonthBreakdown } = discretionaryData;

  // Monthly totals table
  const monthRows = monthlyTotals.map((m, idx) => {
    const trend = idx > 0 ? getSpendingTrendIndicator(m.total, monthlyTotals[idx - 1].total) : '';
    const isCurrent = idx === monthlyTotals.length - 1;
    const style = isCurrent ? `${styles.td}; background-color: #eff6ff;` : styles.td;
    const styleRight = isCurrent ? `${styles.tdRight}; background-color: #eff6ff;` : styles.tdRight;

    return `
      <tr>
        <td style="${style}">${formatMonthShort(m.month)}${isCurrent ? ' (MTD)' : ''}</td>
        <td style="${styleRight}">${formatCurrency(m.total)}</td>
        <td style="${styles.tdRight}">${trend}</td>
      </tr>
    `;
  }).join('');

  // Current month breakdown by category
  const categoryRows = currentMonthBreakdown.map(cat => `
    <tr>
      <td style="${styles.td}">${cat.category}</td>
      <td style="${styles.tdRight}">${formatCurrency(cat.amount)}</td>
    </tr>
  `).join('');

  const currentTotal = monthlyTotals[monthlyTotals.length - 1]?.total || 0;

  return `
    <div style="${styles.section}">
      <h2 style="${styles.sectionTitle}">🛍️ Discretionary Spending</h2>

      <h3 style="margin: 0 0 12px 0; font-size: 16px; font-weight: 600; color: #374151;">Monthly Totals</h3>
      <table style="${styles.table}; margin-bottom: 24px;">
        <thead>
          <tr>
            <th style="${styles.th}">Month</th>
            <th style="${styles.thRight}">Total</th>
            <th style="${styles.thRight}">Trend</th>
          </tr>
        </thead>
        <tbody>
          ${monthRows}
        </tbody>
      </table>

      <h3 style="margin: 0 0 12px 0; font-size: 16px; font-weight: 600; color: #374151;">Current Month Breakdown</h3>
      <table style="${styles.table}">
        <thead>
          <tr>
            <th style="${styles.th}">Category</th>
            <th style="${styles.thRight}">Spent</th>
          </tr>
        </thead>
        <tbody>
          ${categoryRows}
          <tr style="${styles.totalRow}">
            <td style="${styles.tdBold}">Total Discretionary</td>
            <td style="${styles.tdRight}; color: #dc2626; font-weight: 700; font-size: 16px;">${formatCurrency(currentTotal)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `;
}

/**
 * Generates the footer section
 */
function renderFooter() {
  return `
    <div style="${styles.footer}">
      <p style="${styles.footerText}">Report generated: ${formatTimestamp()}</p>
      <p style="${styles.footerText}">Powered by <strong>Actual Budget</strong></p>
    </div>
  `;
}

/**
 * Generates the complete HTML email
 */
function generateHTML(data) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>Budget Report</title>
</head>
<body style="${styles.body}">
  <div style="${styles.container}">
    ${renderHeader()}
    ${renderAccountBalances(data.accounts)}
    <div style="${styles.divider}"></div>
    ${renderBudgetSummary(data.budget)}
    <div style="${styles.divider}"></div>
    ${renderIncome(data.income)}
    <div style="${styles.divider}"></div>
    ${renderSpending(data.spending)}
    <div style="${styles.divider}"></div>
    ${renderDiscretionary(data.discretionary)}
    <div style="${styles.divider}"></div>
    ${renderFooter()}
  </div>
</body>
</html>
  `.trim();
}

module.exports = {
  generateHTML
};
