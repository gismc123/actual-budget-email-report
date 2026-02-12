const api = require('@actual-app/api');

/**
 * Get current month budget summary (totals only).
 * Returns: { month, totalBudgeted, totalSpent, remaining, percentUsed, verdict }
 */
async function getBudgetSummary() {
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const budget = await api.getBudgetMonth(month);

  let totalBudgeted = 0;
  let totalSpent = 0;

  for (const group of budget.categoryGroups || []) {
    // Skip income groups
    if (group.is_income) continue;

    for (const cat of group.categories || []) {
      totalBudgeted += cat.budgeted || 0;
      totalSpent += cat.spent || 0;
    }
  }

  // Convert from integer (cents) to dollars
  totalBudgeted = totalBudgeted / 100;
  // Spent is negative in Actual, so we negate to get a positive number
  totalSpent = Math.abs(totalSpent / 100);
  const remaining = totalBudgeted - totalSpent;

  const percentUsed = totalBudgeted > 0
    ? Math.round((totalSpent / totalBudgeted) * 100)
    : 0;

  let verdict;
  if (percentUsed < 75) {
    verdict = 'On track';
  } else if (percentUsed <= 100) {
    verdict = 'Caution';
  } else {
    verdict = 'Over budget';
  }

  return {
    month,
    totalBudgeted,
    totalSpent,
    remaining,
    percentUsed,
    verdict,
  };
}

module.exports = { getBudgetSummary };
