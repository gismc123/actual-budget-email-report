/**
 * Test Script — Email Rendering
 * Generates a full HTML email from live Actual Budget data and saves it for preview
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { gatherReportData } = require('../src/data');
const { renderReport } = require('../src/email/render');

async function testRender() {
  console.log('Email Rendering Test');
  console.log('===================\n');

  try {
    // Step 1: Gather report data
    console.log('Step 1: Gathering report data from Actual Budget...');
    const data = await gatherReportData();
    console.log('✓ Data gathered successfully\n');

    // Step 2: Render the email
    console.log('Step 2: Rendering email...');
    const { html, text, subject } = renderReport(data);
    console.log('✓ Email rendered successfully\n');

    // Step 3: Save HTML to file for preview
    const outputPath = path.join(__dirname, '..', 'test-email-output.html');
    fs.writeFileSync(outputPath, html, 'utf8');
    console.log(`✓ HTML email saved to: ${outputPath}\n`);

    // Step 4: Display email details
    console.log('Email Details:');
    console.log('-------------');
    console.log(`Subject: ${subject}`);
    console.log(`HTML size: ${(html.length / 1024).toFixed(2)} KB`);
    console.log(`Text size: ${(text.length / 1024).toFixed(2)} KB`);
    console.log();

    // Step 5: Show text preview
    console.log('Plain Text Preview (first 500 chars):');
    console.log('-------------------------------------');
    console.log(text.substring(0, 500));
    console.log('...\n');

    // Step 6: Summary
    console.log('✓ Test Complete!');
    console.log();
    console.log('Next Steps:');
    console.log('1. Open test-email-output.html in a web browser to preview the email');
    console.log('2. Verify all sections render correctly');
    console.log('3. Check that colors, formatting, and data are accurate');
    console.log();
    console.log('To send a test email, run:');
    console.log('  npm run test:email');

  } catch (error) {
    console.error('✗ Test failed:', error.message);
    if (error.stack) {
      console.error('\nStack trace:');
      console.error(error.stack);
    }
    process.exit(1);
  }
}

testRender();
