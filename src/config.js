require('dotenv').config();

function required(name) {
  const value = process.env[name];
  if (!value) {
    console.error(`ERROR: Missing required environment variable: ${name}`);
    console.error(`       Copy .env.example to .env and fill in the required values.`);
    process.exit(1);
  }
  return value;
}

function parseList(value) {
  if (!value) return [];
  return value.split(',').map(item => item.trim()).filter(Boolean);
}

const config = {
  actual: {
    serverURL: required('ACTUAL_SERVER_URL'),
    password: required('ACTUAL_PASSWORD'),
    syncID: required('ACTUAL_SYNC_ID'),
    e2ePassword: process.env.ACTUAL_E2E_PASSWORD || null,
    dataDir: process.env.ACTUAL_DATA_DIR || './actual-data',
  },

  smtp: {
    host: required('SMTP_HOST'),
    port: parseInt(process.env.SMTP_PORT || '465', 10),
    secure: (process.env.SMTP_SECURE || 'true') === 'true',
    user: required('SMTP_USER'),
    password: required('SMTP_PASSWORD'),
    from: required('SMTP_FROM'),
  },

  recipients: parseList(required('EMAIL_RECIPIENTS')),

  schedule: {
    cron: process.env.CRON_SCHEDULE || '0 9 * * 2,4,6',
    timezone: process.env.CRON_TIMEZONE || 'America/New_York',
  },

  greetingName: process.env.GREETING_NAME || 'there',

  discretionaryCategories: parseList(process.env.DISCRETIONARY_CATEGORIES),
};

module.exports = config;
