#!/usr/bin/env node

/**
 * Test script to verify SMTP connectivity.
 * Sends a simple test email to the configured SMTP from address.
 * Usage: node scripts/test-email.js
 */

require('dotenv').config();

const nodemailer = require('nodemailer');

async function testEmail() {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '465', 10);
  const secure = (process.env.SMTP_SECURE || 'true') === 'true';
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  const from = process.env.SMTP_FROM;

  console.log('=== SMTP Connection Test ===\n');
  console.log(`Host:   ${host}`);
  console.log(`Port:   ${port}`);
  console.log(`Secure: ${secure}`);
  console.log(`User:   ${user}`);
  console.log(`From:   ${from}\n`);

  if (!host || !user || !password) {
    console.error('✗ Missing required SMTP environment variables.');
    console.error('  Ensure SMTP_HOST, SMTP_USER, and SMTP_PASSWORD are set in .env');
    process.exit(1);
  }

  try {
    console.log('1. Creating SMTP transport...');
    const transport = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: {
        user,
        pass: password,
      },
    });

    console.log('2. Verifying SMTP connection...');
    await transport.verify();
    console.log('   ✓ SMTP connection verified\n');

    console.log('3. Sending test email...');
    const info = await transport.sendMail({
      from,
      to: from, // Send test email to self
      subject: 'Actual Budget Email Report — SMTP Test',
      text: 'This is a test email from the Actual Budget Email Report system.\n\nIf you received this, SMTP is configured correctly.',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #2563eb;">SMTP Test Successful</h2>
          <p>This is a test email from the <strong>Actual Budget Email Report</strong> system.</p>
          <p>If you received this, SMTP is configured correctly.</p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
          <p style="color: #6b7280; font-size: 12px;">Sent at: ${new Date().toLocaleString('en-US', { timeZone: 'America/New_York' })} ET</p>
        </div>
      `,
    });

    console.log(`   ✓ Test email sent successfully`);
    console.log(`   Message ID: ${info.messageId}\n`);
    console.log('=== SMTP test PASSED ===');

  } catch (err) {
    console.error('\n✗ SMTP test FAILED:\n');
    console.error(`  ${err.message}`);
    if (err.code === 'EAUTH') {
      console.error('\n  → Authentication failed. Check SMTP_USER and SMTP_PASSWORD in .env');
    } else if (err.code === 'ECONNREFUSED') {
      console.error(`\n  → Connection refused at ${host}:${port}. Check host and port.`);
    } else if (err.code === 'ESOCKET') {
      console.error(`\n  → Socket error. Try toggling SMTP_SECURE or checking the port.`);
    }
    process.exit(1);
  }
}

testEmail();
