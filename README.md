# PocketLedger

A calm, responsive personal-finance dashboard built with plain HTML, CSS, and JavaScript. No build step or dependencies required.

## Run it

Open `index.html` in a browser, or serve this folder with any static web server. The first visit includes clearly labeled sample transactions, budgets, and savings goals so you can explore the dashboard. Data is saved in your browser's local storage on this device; it is not sent to a server. Clearing the browser's site data resets the app to its sample state.

## Features

- Overview dashboard with current balance, monthly income and expenses, and remaining budget.
- Add income and expense transactions, choose categories, search and filter the transaction list, and delete entries.
- Monthly spending limits with category-level progress and overspending indicators.
- Six-month cash-flow bar chart and a categorized spending breakdown.
- Savings goals with target amounts, optional dates, and contributions.
- Responsive desktop and mobile layouts.

## Notes

The display currency is USD. The charts are rendered with the browser canvas and CSS; there are no external charting or application libraries. Google Fonts are loaded from Google Fonts when a network connection is available, with system fallbacks.
