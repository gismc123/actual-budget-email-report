const api = require('@actual-app/api');
const config = require('../config');
const { getAccountBalances } = require('./accounts');
const { getBudgetSummary } = require('./budget');
const { getIncomeSummary } = require('./income');
const { getSpendingSummary } = require('./spending');
const { getDiscretionarySummary } = require('./discretionary');

/**
 * Gather all report data from Actual Budget.
 * Handles the full API lifecycle: init → download → query → shutdown.
 * Returns a unified data object ready for the email template.
 */
async function gatherReportData() {
  try {
    console.log('Initializing Actual Budget API...');
    await api.init({
      serverURL: config.actual.serverURL,
      password: config.actual.password,
      dataDir: config.actual.dataDir,
    });

    console.log('Downloading budget...');
    await api.downloadBudget(config.actual.syncID, {
      password: config.actual.e2ePassword,
    });

    console.log('Fetching account balances...');
    const accounts = await getAccountBalances();

    console.log('Fetching budget summary...');
    const budget = await getBudgetSummary();

    console.log('Fetching income summary...');
    const income = await getIncomeSummary();

    console.log('Fetching spending summary...');
    const spending = await getSpendingSummary();

    console.log('Fetching discretionary spending...');
    const discretionary = await getDiscretionarySummary();

    console.log('Data extraction complete.');

    return {
      generatedAt: new Date(),
      accounts,
      budget,
      income,
      spending,
      discretionary,
    };
  } finally {
    try {
      await api.shutdown();
    } catch (_) {}
  }
}

module.exports = { gatherReportData };
