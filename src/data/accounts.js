const api = require('@actual-app/api');
const { q, runQuery } = require('@actual-app/api');

/**
 * Get the last transaction for an account
 * @param {string} accountId - The account ID
 * @returns {Object|null} Last transaction with { date, payee, amount } or null if no transactions
 */
async function getLastTransaction(accountId) {
  try {
    const { data } = await runQuery(
      q('transactions')
        .filter({ account: accountId })
        .select(['date', 'payee', 'amount'])
        .orderBy({ date: 'desc' })
        .limit(1)
    );

    if (data && data.length > 0) {
      const transaction = data[0];
      // Get payee name if available
      let payeeName = 'Unknown';
      if (transaction.payee) {
        try {
          const payees = await api.getPayees();
          const payee = payees.find(p => p.id === transaction.payee);
          payeeName = payee ? payee.name : 'Unknown';
        } catch (error) {
          // If we can't get payee, use Unknown
          payeeName = 'Unknown';
        }
      }

      return {
        date: transaction.date,
        description: payeeName,
        amount: transaction.amount,
      };
    }

    return null;
  } catch (error) {
    console.error(`Error fetching last transaction for account ${accountId}:`, error.message);
    return null;
  }
}

/**
 * Fetch all account balances and compute net worth.
 * Returns: { accounts: [{ name, balance, type, closed, lastTransaction }], netWorth }
 * Note: Actual stores amounts as integers (cents). Keep in cents; formatter will convert to dollars.
 */
async function getAccountBalances() {
  const accounts = await api.getAccounts();

  const results = [];
  for (const acct of accounts) {
    const balanceInt = await api.getAccountBalance(acct.id);
    const lastTransaction = await getLastTransaction(acct.id);

    results.push({
      id: acct.id,
      name: acct.name,
      balance: balanceInt,
      type: acct.type || null,
      closed: acct.closed || false,
      offbudget: acct.offbudget || false,
      lastTransaction: lastTransaction,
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
