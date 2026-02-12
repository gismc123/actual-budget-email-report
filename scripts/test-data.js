#!/usr/bin/env node

/**
 * Test script to verify Phase 2 data extraction modules.
 * Usage: node scripts/test-data.js
 */

require('dotenv').config();

const { gatherReportData } = require('../src/data');

async function main() {
  console.log('=== Phase 2 Data Extraction Test ===\n');

  try {
    const data = await gatherReportData();

    // 1. Account Balances
    console.log('\n--- Account Balances ---');
    for (const acct of data.accounts.accounts) {
      const prefix = acct.balance < 0 ? '-' : ' ';
      console.log(`  ${acct.name}: ${prefix}$${Math.abs(acct.balance).toFixed(2)}`);
    }
    console.log(`  Net Worth: $${data.accounts.netWorth.toFixed(2)}`);

    // 2. Budget Summary
    console.log('\n--- Budget Summary ---');
    console.log(`  Month: ${data.budget.month}`);
    console.log(`  Budgeted: $${data.budget.totalBudgeted.toFixed(2)}`);
    console.log(`  Spent:    $${data.budget.totalSpent.toFixed(2)}`);
    console.log(`  Remaining: $${data.budget.remaining.toFixed(2)}`);
    console.log(`  Used: ${data.budget.percentUsed}%`);
    console.log(`  Verdict: ${data.budget.verdict}`);

    // 3. Income Summary
    console.log('\n--- Income (Rolling 3 Months + Current) ---');
    for (const m of data.income.months) {
      console.log(`  ${m.month}: $${m.total.toFixed(2)}`);
    }

    // 4. Spending Summary
    console.log('\n--- Total Spending (Rolling 3 Months + Current) ---');
    for (const m of data.spending.months) {
      console.log(`  ${m.month}: $${m.total.toFixed(2)}`);
    }

    // 5. Discretionary Spending
    console.log('\n--- Discretionary Spending ---');
    console.log('  Monthly Totals:');
    for (const m of data.discretionary.monthlyTotals) {
      console.log(`    ${m.month}: $${m.total.toFixed(2)}`);
    }
    console.log('  Current Month Breakdown:');
    for (const item of data.discretionary.currentMonthBreakdown) {
      console.log(`    ${item.category}: $${item.amount.toFixed(2)}`);
    }

    const matched = Object.keys(data.discretionary.categoryMap).length;
    const configured = process.env.DISCRETIONARY_CATEGORIES
      ? process.env.DISCRETIONARY_CATEGORIES.split(',').length
      : 0;
    console.log(`  Categories matched: ${matched}/${configured}`);

    console.log('\n=== Data extraction test PASSED ===');

  } catch (err) {
    console.error('\n✗ Data extraction test FAILED:\n');
    console.error(`  ${err.message}`);
    console.error(err.stack);
    process.exit(1);
  }
}

main();
