# Actual Budget Email Report

Automated financial reporting system that extracts data from an [Actual Budget](https://actualbudget.org/) instance and delivers rich HTML email reports on a configurable schedule.

Get a clear snapshot of your financial position delivered to your inbox: account balances, budget performance, income and spending trends, and discretionary spending breakdowns — all without opening Actual Budget.

## Features

- **Account Balances** — Current balances for all on-budget accounts with net worth total
- **Budget Summary** — Month-to-date budget vs. actual with visual progress bar and verdict (On track / Caution / Over budget)
- **Income Trends** — Rolling 3-month income summary with month-over-month trend indicators
- **Spending Trends** — Rolling 3-month total spending summary with trend indicators
- **Discretionary Spending** — Configurable category tracking with per-category breakdown and 3-month rolling totals
- **Scheduled Delivery** — Cron-based scheduling (default: Tue/Thu/Sat at 9 AM ET)
- **Manual Trigger** — Send reports on demand via CLI with `--now` flag
- **Multiple Recipients** — Send to multiple email addresses with configurable shortcuts
- **Docker Ready** — Production-ready Dockerfile and docker-compose setup
- **Email Client Compatible** — Table-based HTML layout tested across Gmail, Outlook, and Apple Mail

## Prerequisites

- **Node.js 20+** (if running without Docker)
- **Docker & Docker Compose** (recommended for deployment)
- A running **Actual Budget** instance with API access
- An **SMTP server** for sending emails (port 465/SSL recommended)

## Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/your-username/actual-budget-email-report.git
cd actual-budget-email-report
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` with your actual values. At minimum, you need:

```bash
# Actual Budget connection
ACTUAL_SERVER_URL=http://localhost:5006
ACTUAL_PASSWORD=your-password
ACTUAL_SYNC_ID=your-budget-sync-id

# SMTP settings
SMTP_HOST=mail.example.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=you@example.com
SMTP_PASSWORD=your-email-password
SMTP_FROM=you@example.com

# Recipients
EMAIL_RECIPIENTS=recipient1@example.com,recipient2@example.com
```

### 3. Test your connections

```bash
npm install

# Test Actual Budget API
npm run test:connection

# Test SMTP
npm run test:email
```

### 4. Send your first report

```bash
# Send immediately
node src/index.js --now

# Or start the scheduler
npm start
```

### 5. Deploy with Docker (recommended)

```bash
docker-compose up -d
```

## Configuration Reference

All configuration is done via environment variables in `.env`. See [.env.example](.env.example) for a complete template.

### Actual Budget

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `ACTUAL_SERVER_URL` | Yes | URL of your Actual Budget instance | `http://localhost:5006` |
| `ACTUAL_PASSWORD` | Yes | Actual Budget login password | `my-password` |
| `ACTUAL_SYNC_ID` | Yes | Sync ID of the budget to report on | `My-Finances-abc1234` |
| `ACTUAL_E2E_PASSWORD` | No | End-to-end encryption password (if enabled) | `e2e-secret` |
| `ACTUAL_DATA_DIR` | No | Local cache directory | `./actual-data` |
| `ACTUAL_BUDGET_URL` | No | URL to link in the email header (opens Actual in browser) | `https://budget.example.com` |

### SMTP

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `SMTP_HOST` | Yes | — | SMTP server hostname |
| `SMTP_PORT` | No | `465` | SMTP server port |
| `SMTP_SECURE` | No | `true` | Use SSL/TLS |
| `SMTP_USER` | Yes | — | SMTP username |
| `SMTP_PASSWORD` | Yes | — | SMTP password |
| `SMTP_FROM` | Yes | — | Sender email address |

### Recipients & Schedule

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `EMAIL_RECIPIENTS` | Yes | — | Comma-separated list of recipient emails |
| `RECIPIENT_SHORTCUTS` | No | — | Named shortcuts (e.g., `alice:alice@example.com,bob:bob@example.com`) |
| `GREETING_NAME` | No | `there` | Name used in email greeting ("Good morning, ...") |
| `CRON_SCHEDULE` | No | `0 9 * * 2,4,6` | Cron expression for report schedule |
| `CRON_TIMEZONE` | No | `America/New_York` | Timezone for the cron schedule |

### Discretionary Categories

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DISCRETIONARY_CATEGORIES` | No | — | Comma-separated list of category names to track as discretionary spending |

Category names must match your Actual Budget categories (case-insensitive). Example:

```bash
DISCRETIONARY_CATEGORIES="Dining out,Clothing,Entertainment,Amazon,Subscriptions"
```

## Usage

### Docker (recommended)

```bash
# Start the scheduler (runs in background)
docker-compose up -d

# View logs
docker-compose logs -f

# Send a report now
docker-compose run --rm ab-email-report node src/index.js --now

# Send to a specific recipient
docker-compose run --rm ab-email-report node src/index.js --now --to user@example.com

# Stop
docker-compose down
```

### Node.js (direct)

```bash
# Start the scheduler
npm start

# Send a report now
node src/index.js --now

# Send to specific recipients
node src/index.js --now --to user@example.com
node src/index.js --now --to alice,bob    # using shortcuts

# Show help
node src/index.js --help
```

## Customization

### Change the schedule

Edit `CRON_SCHEDULE` in `.env`:

```bash
# Every weekday at 8:30 AM
CRON_SCHEDULE=30 8 * * 1-5

# Every day at 9 AM
CRON_SCHEDULE=0 9 * * *

# Every Monday at 10 AM
CRON_SCHEDULE=0 10 * * 1
```

### Add or remove discretionary categories

Update `DISCRETIONARY_CATEGORIES` in `.env`. Category names must match your Actual Budget categories exactly (case-insensitive matching is supported). The application logs a warning for any configured category not found in your budget.

### Modify the email template

The email template is in [src/email/template.js](src/email/template.js). It uses table-based HTML with inline styles for maximum email client compatibility. Formatting utilities are in [src/email/formatters.js](src/email/formatters.js).

### Add a new report section

1. Create a data module in `src/data/` that fetches data from the Actual Budget API
2. Register it in [src/data/index.js](src/data/index.js) to include it in the data gathering step
3. Add a render function in [src/email/template.js](src/email/template.js)
4. Test with `npm run test:render` and `node src/index.js --now`

## Architecture

```
┌──────────────────────────────────────────────────────────┐
│  Docker: ab-email-report container                       │
│                                                          │
│  ┌─────────┐   ┌────────────┐   ┌──────────┐            │
│  │  Cron   │──▶│  Data      │──▶│  Email   │──▶ SMTP    │
│  │ Schedule│   │  Extractor │   │  Builder │            │
│  └─────────┘   └────────────┘   └──────────┘            │
│                      │                                   │
│                      ▼                                   │
│              Actual Budget API                           │
└──────────────────────────────────────────────────────────┘
```

**Stack**: Node.js 20, `@actual-app/api`, `nodemailer`, `node-cron`, `dotenv`

```
src/
├── index.js              # Entry point & CLI
├── config.js             # Environment config with validation
├── logger.js             # Structured logging
├── scheduler.js          # Cron scheduling
├── data/
│   ├── index.js          # Data orchestrator
│   ├── accounts.js       # Account balances & net worth
│   ├── budget.js         # Budget vs. actual summary
│   ├── income.js         # Rolling income summary
│   ├── spending.js       # Rolling spending summary
│   └── discretionary.js  # Discretionary category tracking
└── email/
    ├── template.js       # HTML email template
    ├── formatters.js     # Currency, date, trend formatting
    ├── render.js         # Report rendering orchestrator
    └── sender.js         # SMTP sender with retry logic
```

## Troubleshooting

### Actual Budget connection fails

- Verify your Actual Budget instance is running and accessible
- Check `ACTUAL_SERVER_URL` points to the correct host and port
- If running in Docker with `network_mode: host`, use `localhost` to reach services on the same machine
- Test connectivity: `npm run test:connection`

### SMTP authentication fails

- Verify `SMTP_USER` and `SMTP_PASSWORD` in `.env`
- Ensure your email provider allows SMTP access (some require app-specific passwords)
- Check `SMTP_PORT` and `SMTP_SECURE` match your provider's requirements
- Test connectivity: `npm run test:email`

### Category not found warnings

- Category names in `DISCRETIONARY_CATEGORIES` must match your Actual Budget categories
- Matching is case-insensitive but otherwise must be exact
- Run `npm run test:data` to see all available categories in your budget

### Docker networking issues

- The default `docker-compose.yml` uses `network_mode: host` so the container can reach services on the host
- If your Actual Budget instance runs in a separate Docker container, ensure both containers can communicate (shared network or host networking)

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/my-feature`)
3. Make your changes
4. Test with `npm run test:data` and `npm run test:render`
5. Commit your changes
6. Push to your branch and open a pull request

## License

[MIT](LICENSE)
