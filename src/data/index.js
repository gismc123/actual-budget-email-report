const api = require('@actual-app/api');
const config = require('../config');
const logger = require('../logger');
const { getAccountBalances } = require('./accounts');
const { getBudgetSummary } = require('./budget');
const { getIncomeSummary } = require('./income');
const { getSpendingSummary } = require('./spending');
const { getDiscretionarySummary } = require('./discretionary');

/**
 * Gather all report data from Actual Budget.
 * Handles the full API lifecycle: init → download → query → shutdown.
 * Returns a unified data object ready for the email template.
 * @throws {Error} If unable to connect to Actual Budget or fetch data
 */
async function gatherReportData() {
  const startTime = Date.now();

  try {
    logger.info('Initializing Actual Budget API...');
    try {
      await api.init({
        serverURL: config.actual.serverURL,
        password: config.actual.password,
        dataDir: config.actual.dataDir,
      });
      logger.success('Connected to Actual Budget server');
    } catch (error) {
      throw new Error(
        `Failed to connect to Actual Budget server at ${config.actual.serverURL}. ` +
        `Ensure the server is running and accessible. Original error: ${error.message}`
      );
    }

    logger.info('Downloading budget...');
    try {
      await api.downloadBudget(config.actual.syncID, {
        password: config.actual.e2ePassword,
      });
      logger.success('Budget downloaded successfully');
    } catch (error) {
      throw new Error(
        `Failed to download budget (Sync ID: ${config.actual.syncID}). ` +
        `Check your Sync ID and E2E password settings. Original error: ${error.message}`
      );
    }

    logger.info('Fetching account balances...');
    const accounts = await getAccountBalances();
    logger.success(`Fetched ${accounts.accounts.length} accounts`);

    logger.info('Fetching budget summary...');
    const budget = await getBudgetSummary();
    logger.success('Budget summary retrieved');

    logger.info('Fetching income summary...');
    const income = await getIncomeSummary();
    logger.success(`Income summary retrieved (${income.months.length} months)`);

    logger.info('Fetching spending summary...');
    const spending = await getSpendingSummary();
    logger.success(`Spending summary retrieved (${spending.months.length} months)`);

    logger.info('Fetching discretionary spending...');
    const discretionary = await getDiscretionarySummary();
    logger.success('Discretionary spending retrieved');

    const duration = Date.now() - startTime;
    logger.success(`Data extraction complete in ${(duration / 1000).toFixed(2)}s`);

    return {
      generatedAt: new Date(),
      accounts,
      budget,
      income,
      spending,
      discretionary,
    };
  } catch (error) {
    // Re-throw with context if it's not already a wrapped error
    if (error.message.includes('Failed to connect') || error.message.includes('Failed to download')) {
      throw error;
    }
    throw new Error(`Data extraction failed: ${error.message}`);
  } finally {
    try {
      await api.shutdown();
    } catch (_) {
      // Silently ignore shutdown errors
    }
  }
}

module.exports = { gatherReportData };
