# SpendStory

**Every expense has a story.**

SpendStory is a thoughtful personal finance tracker focused on balanced money management. It aims to make everyday money decisions feel clearer, calmer, and more approachable.

> It's not about spending less. It's about finding your balance.

## Current version

The first browser-based prototype includes:
- A simple monthly money overview (income, spending, and available balance)
- A recent-activity list with sample entries
- A working add-expense form
- Basic category filters
- A responsive layout for desktop and mobile

**Prototype note:** transactions currently live in React state and reset when the page is refreshed. Persistent storage, accounts, budgets, charts, and sync are planned for later iterations. All initial entries are illustrative sample data.

## Tech stack

- React
- TypeScript
- Vite
- CSS

The project is intentionally browser-first: you can work on it in StackBlitz without installing Node.js on your computer.

## Run in StackBlitz

1. Open [SpendStory on StackBlitz](https://stackblitz.com/github/Aryapriya181/SpendStory).
2. Wait for dependencies to install.
3. Open the preview and try adding an expense.
4. Make changes in the editor. Commit and push your work to GitHub when ready.

## Run locally (optional)

If you later choose to develop locally, install a current Node.js LTS release, then run:

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```

## Roadmap

- [ ] Persist transactions safely in the browser
- [ ] Edit and delete transactions
- [ ] Search and date-range filters
- [ ] Monthly budgets and category breakdowns
- [ ] Spending calendar and thoughtful insights
- [ ] Export and backup
- [ ] Optional account sync
- [ ] Accessibility and automated tests
- [ ] Progressive Web App support

## Privacy

Use synthetic sample information while developing. Never commit passwords, API keys, or real personal financial records to this public repository.

## Project status

Early prototype — built iteratively as a learning and portfolio project.
