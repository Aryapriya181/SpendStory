# SpendStory

**Every expense has a story.**

SpendStory is a browser-based personal finance tracker designed to make everyday money decisions clearer, calmer, and more intentional.

> It's not about spending less. It's about finding your balance.

## Features

- **Money overview** — total income, total expenses, available balance, today's spending, and this month's spending.
- **Income and expense tracking** — record an amount, category, date, and note/title.
- **Transaction management** — edit, delete, search, and filter activity.
- **Spending calendar** — explore recorded income and expenses day by day.
- **Monthly insights** — see category totals and spending proportions.
- **Monthly budgets** — set a spending limit and track progress.
- **Savings goals** — create goals, set optional target dates, and record contributions.
- **Monthly reflection** — review income, expenses, active days, and your most-used expense category.
- **CSV backup and restore** — export transactions or import a SpendStory CSV backup.
- **Personalisation** — light, dark, or system appearance; five accent colours; compact layout; and a Sunday/Monday calendar start.

## Try SpendStory

Open the project in StackBlitz:

[Launch SpendStory](https://stackblitz.com/github/Aryapriya181/SpendStory)

Wait for dependencies to install, then use the preview pane. No local Node.js installation is required to work in StackBlitz.

## Tech stack

- React 19
- TypeScript
- Vite
- CSS
- Browser localStorage for local persistence

## Run locally (optional)

If you choose to develop locally, install a current Node.js LTS release and run:

```bash
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
```

## Data and privacy

SpendStory currently stores transactions, budgets, savings goals, and preferences in the browser's localStorage. It does **not** have user accounts, a backend, or cloud synchronisation. Data is specific to the browser and device being used; clearing browser data can remove it.

Use **Export CSV** regularly to keep a transaction backup. CSV import accepts SpendStory's exported column format. The public repository should contain only illustrative sample data—never commit real personal financial records, passwords, or API keys.

## Current limitations

- Data does not automatically sync between browsers or devices.
- Savings goal contributions are tracked as a running total; a dated contribution ledger is not available yet.
- CSV import is designed for SpendStory CSV exports, not arbitrary bank statement formats.
- Automated tests and a production deployment are not yet configured.

## Project status

An evolving learning and portfolio project. Features are being developed iteratively, with an emphasis on practical React/TypeScript skills, clear UX, accessibility, and privacy-aware local storage.
