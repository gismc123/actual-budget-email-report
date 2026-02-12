#!/usr/bin/env node

/**
 * Test script to verify connectivity to Actual Budget.
 * Usage: node scripts/test-connection.js
 */

require('dotenv').config();

const api = require('@actual-app/api');

async function testConnection() {
  const serverURL = process.env.ACTUAL_SERVER_URL;
  const password = process.env.ACTUAL_PASSWORD;
  const syncID = process.env.ACTUAL_SYNC_ID;
  const e2ePassword = process.env.ACTUAL_E2E_PASSWORD || null;
  const dataDir = process.env.ACTUAL_DATA_DIR || './actual-data';

  console.log('=== Actual Budget Connection Test ===\n');
  console.log(`Server URL: ${serverURL}`);
  console.log(`Sync ID:    ${syncID}`);
  console.log(`Data Dir:   ${dataDir}`);
  console.log(`E2E Encryption: ${e2ePassword ? 'Configured' : 'Not configured'}\n`);

  try {
    // Initialize the API
    console.log('1. Initializing API...');
    await api.init({
      serverURL,
      password,
      dataDir,
    });
    console.log('   ✓ API initialized successfully\n');

    // Download the budget
    console.log('2. Downloading budget...');
    await api.downloadBudget(syncID, {
      password: e2ePassword,
    });
    console.log('   ✓ Budget downloaded successfully\n');

    // List accounts
    console.log('3. Fetching accounts...');
    const accounts = await api.getAccounts();
    console.log(`   ✓ Found ${accounts.length} account(s):\n`);
    for (const account of accounts) {
      const status = account.closed ? ' (closed)' : '';
      console.log(`     - ${account.name}${status}`);
    }

    // List categories
    console.log('\n4. Fetching categories...');
    const categories = await api.getCategories();
    console.log(`   ✓ Found ${categories.length} category/group(s):\n`);
    for (const cat of categories) {
      if (cat.is_income) {
        console.log(`     [income]  ${cat.name}`);
      } else if (cat.group_id) {
        console.log(`     - ${cat.name}`);
      } else {
        console.log(`     [group]   ${cat.name}`);
      }
    }

    console.log('\n=== Connection test PASSED ===');
    console.log('\nE2E Encryption Status:');
    if (e2ePassword) {
      console.log('  E2E encryption is ENABLED (password was provided and budget downloaded successfully)');
    } else {
      console.log('  E2E encryption is either DISABLED or not required for API access.');
      console.log('  If budget download succeeded without an E2E password, encryption may be off.');
    }

  } catch (err) {
    console.error('\n✗ Connection test FAILED:\n');
    console.error(`  ${err.message}`);
    if (err.message.includes('encrypt') || err.message.includes('E2E')) {
      console.error('\n  → E2E encryption appears to be ENABLED.');
      console.error('    Set ACTUAL_E2E_PASSWORD in your .env file.');
    }
    process.exit(1);
  } finally {
    try {
      await api.shutdown();
    } catch (_) {}
  }
}

testConnection();
