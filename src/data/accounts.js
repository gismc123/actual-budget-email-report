const api = require('@actual-app/api');

/**
 * Fetch all account balances and compute net worth.
 * Returns: { accounts: [{ name, balance, type, closed }], netWorth }
 * Note: Actual stores amounts as integers (cents). Keep in cents; formatter will convert to dollars.
 */
async function getAccountBalances() {
  const accounts = await api.getAccounts();

  const results = [];
  for (const acct of accounts) {
    const balanceInt = await api.getAccountBalance(acct.id);
    results.push({
      id: acct.id,
      name: acct.name,
      balance: balanceInt,
      type: acct.type || null,
      closed: acct.closed || false,
      offbudget: acct.offbudget || false,
    });
  }

  // Net worth = sum of all open, on-budget account balances
  const netWorth = results
    .filter(a => !a.closed && !a.offbudget)
    .reduce((sum, a) => sum + a.balance, 0);

  return {
    accounts: results.filter(a => !a.closed),
    netWorth,
  };
}

module.exports = { getAccountBalances };
