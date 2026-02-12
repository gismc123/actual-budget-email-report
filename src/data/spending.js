const { q, runQuery } = require('@actual-app/api');
const { getMonthKeys, getMonthRange } = require('./income');

/**
 * Get total spending for the last 3 completed months + current month.
 * Excludes income categories and transfers (transactions with no category
 * that move money between accounts are transfers in Actual).
 * Returns: { months: [{ month, total }] }
 */
async function getSpendingSummary() {
  const monthKeys = getMonthKeys(3);

  const months = [];
  for (const monthKey of monthKeys) {
    const { start, end } = getMonthRange(monthKey);

    const { data } = await runQuery(
      q('transactions')
        .filter({
          $and: [
            { date: { $gte: start } },
            { date: { $lte: end } },
            { 'category.is_income': false },
            // Exclude transfers (they have transfer_id set)
            { transfer_id: null },
          ],
        })
        .calculate({ $sum: '$amount' })
    );

    // Spending is negative in Actual, so we negate to get positive; keep in cents
    months.push({
      month: monthKey,
      total: Math.abs(data || 0),
    });
  }

  return { months };
}

module.exports = { getSpendingSummary };
