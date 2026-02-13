const { getIncomeSummary, getMonthKeys } = require('./income');
const { getSpendingSummary } = require('./spending');

/**
 * Get combined financial summary showing income, spending, and savings
 * for the last 3 completed months + current month.
 * Returns: { months: [{ month, income, spent, savings }] }
 */
async function getFinancialSummary() {
  const [incomeData, spendingData] = await Promise.all([
    getIncomeSummary(),
    getSpendingSummary(),
  ]);

  const months = incomeData.months.map((incomeMonth, idx) => {
    const spentMonth = spendingData.months[idx];
    const income = incomeMonth.total;
    const spent = spentMonth.total;
    const savings = income - spent;

    return {
      month: incomeMonth.month,
      income,
      spent,
      savings,
    };
  });

  return { months };
}

module.exports = { getFinancialSummary };
