const api = require('@actual-app/api');
const { q, runQuery } = require('@actual-app/api');
const { getMonthKeys, getMonthRange } = require('./income');
const config = require('../config');

/**
 * Look up category IDs by name from the configured discretionary categories.
 * Returns a map of { categoryName: categoryId }
 */
async function resolveCategories() {
  const allCategories = await api.getCategories();
  const map = {};

  for (const name of config.discretionaryCategories) {
    const match = allCategories.find(
      c => c.name.toLowerCase() === name.toLowerCase() && c.group_id
    );
    if (match) {
      map[name] = match.id;
    } else {
      console.warn(`Warning: Discretionary category "${name}" not found in budget`);
    }
  }

  return map;
}

/**
 * Get discretionary spending for the last 3 completed months + current month.
 * Returns:
 * {
 *   monthlyTotals: [{ month, total }],
 *   currentMonthBreakdown: [{ category, amount }],
 *   categoryMap: { name: id }
 * }
 */
async function getDiscretionarySummary() {
  const categoryMap = await resolveCategories();
  const categoryIds = Object.values(categoryMap);
  const categoryNames = Object.keys(categoryMap);

  if (categoryIds.length === 0) {
    return {
      monthlyTotals: [],
      currentMonthBreakdown: [],
      categoryMap: {},
    };
  }

  const monthKeys = getMonthKeys(3);
  const currentMonth = monthKeys[monthKeys.length - 1];

  // Get monthly totals across all discretionary categories
  const monthlyTotals = [];
  for (const monthKey of monthKeys) {
    const { start, end } = getMonthRange(monthKey);

    const { data } = await runQuery(
      q('transactions')
        .filter({
          $and: [
            { date: { $gte: start } },
            { date: { $lte: end } },
            { category: { $oneof: categoryIds } },
          ],
        })
        .calculate({ $sum: '$amount' })
    );

    monthlyTotals.push({
      month: monthKey,
      total: Math.abs((data || 0) / 100),
    });
  }

  // Get per-category breakdown for the current month
  const { start, end } = getMonthRange(currentMonth);
  const currentMonthBreakdown = [];

  for (const name of categoryNames) {
    const catId = categoryMap[name];
    const { data } = await runQuery(
      q('transactions')
        .filter({
          $and: [
            { date: { $gte: start } },
            { date: { $lte: end } },
            { category: catId },
          ],
        })
        .calculate({ $sum: '$amount' })
    );

    const amount = Math.abs((data || 0) / 100);
    if (amount > 0) {
      currentMonthBreakdown.push({ category: name, amount });
    }
  }

  // Sort breakdown by amount descending
  currentMonthBreakdown.sort((a, b) => b.amount - a.amount);

  return {
    monthlyTotals,
    currentMonthBreakdown,
    categoryMap,
  };
}

module.exports = { getDiscretionarySummary };
