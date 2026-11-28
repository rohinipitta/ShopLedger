# ShopLedger

## Stack
- Node.js CommonJS app using Express 4 and body-parser for JSON request parsing.
- Browser UI is static HTML, CSS, and JavaScript under `public/`.
- Persistent application data is stored in `data/db.json` via synchronous filesystem reads and writes in `lib/store.js`.

## Module map
- `routes/customers.js` — lists customer and settlement data; records Khata settlements.
- `routes/orders.js` — lists and fetches orders; places and cancels orders.
- `routes/products.js` — lists products and active coupons.
- `routes/reports.js` — dashboard and GST reports, pricing preview, and admin export.
- `lib/coupons.js` — normalizes, validates, calculates, and lists coupons.
- `lib/dates.js` — formats today’s date, normalizes date keys, and derives fiscal years.
- `lib/inventory.js` — finds products, checks/reserves/releases stock, and summarizes inventory.
- `lib/invoice.js` — computes invoice figures and renders printable invoice HTML.
- `lib/ledger.js` — looks up customers and manages Khata balances and settlements.
- `lib/orders.js` — adds, finds, cancels, and filters orders.
- `lib/pricing.js` — computes subtotal, discount, and checkout totals.
- `lib/reports.js` — builds dashboard summaries and GST reconciliation.
- `lib/store.js` — reads/writes `data/db.json`, ensures its structure, and appends audit entries.
- `lib/tax.js` — resolves GST rates and splits GST into CGST and SGST.

## Commands
- Start the app: `npm start` (runs `node server.js`).
- Run tests with Node’s test runner: `node --test`.

## Rules
1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; they use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket
Invoice total and GST breakdown do not match what the customer was billed.
Allowed files: `lib/invoice.js` (`lib/tax.js` only if truly needed).
