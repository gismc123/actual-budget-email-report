const { q, runQuery } = require('@actual-app/api');

/**
 * Build date range for a given month (YYYY-MM format).
 * Returns { start: 'YYYY-MM-01', end: 'YYYY-MM-lastday' }
 */
function getMonthRange(yearMonth) {
  const [year, month] = yearMonth.split('-').map(Number);
  const start = `${yearMonth}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const end = `${yearMonth}-${String(lastDay).padStart(2, '0')}`;
  return { start, end };
}

/**
 * Get the last N completed months plus current month as YYYY-MM strings.
 */
function getMonthKeys(count) {
  const now = new Date();
  const months = [];
  for (let i = count; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return months;
}

/**
 * Get income totals for the last 3 completed months + current month.
 * Returns: { months: [{ month, total }] }
 */
async function getIncomeSummary() {
  const monthKeys = getMonthKeys(3); // [3 months ago, 2 months ago, last month, current]

  const months = [];
  for (const monthKey of monthKeys) {
    const { start, end } = getMonthRange(monthKey);

    const { data } = await runQuery(
      q('transactions')
        .filter({
          $and: [
            { date: { $gte: start } },
            { date: { $lte: end } },
            { 'category.is_income': true },
          ],
        })
        .calculate({ $sum: '$amount' })
    );

    // Income amounts are positive in Actual; keep in cents
    months.push({
      month: monthKey,
      total: data || 0,
    });
  }

  return { months };
}

module.exports = { getIncomeSummary, getMonthKeys, getMonthRange };
