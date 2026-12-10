# ShopPulse

An operations dashboard for a fictional Indian D2C beauty and wellness brand, built by adapting the [Mazer](https://github.com/zuramai/mazer) Bootstrap 5 admin template. Every number on screen comes from `data.json` or from a json-server mock REST API. Nothing on the five ShopPulse pages is hard-coded.

> **Live demo:** https://kanta27.github.io/shoppulse/  ·  **Repository:** https://github.com/kanta27/shoppulse
> All data is synthetic. Names, emails and orders are generated and belong to no real person.

![Overview, light mode](docs/screenshots/overview-light.png)

| Dark mode | Order detail drawer |
| --- | --- |
| ![Overview, dark mode](docs/screenshots/overview-dark.png) | ![Orders with the detail drawer open](docs/screenshots/orders-drawer.png) |
| ![Customers, dark mode](docs/screenshots/customers-dark.png) | ![Settings](docs/screenshots/settings.png) |

| Phone (390 px) | Tablet (768 px) |
| --- | --- |
| ![Overview on a phone](docs/screenshots/mobile-overview.png) | ![Orders on a tablet](docs/screenshots/tablet-orders.png) |

## What it does

| Page | What it shows | Bound to |
| --- | --- | --- |
| **Overview** | Greeting, 4 KPI cards with sparklines and change vs the previous period, revenue and orders trend, a "needs attention" list, sales by category, top products, low stock, recent orders. A 7D / 30D / 90D / 12M switch recalculates everything. | `orders`, `products`, `categories`, `customers` |
| **Orders** | 1,818 orders in a sortable, paginated table. Search, status and date-range filters (kept in the URL), a "Stuck 48h+" view of open orders older than two days, a summary strip, CSV export, and a detail drawer with a status timeline where you can mark an order shipped or delivered. | `orders`, `customers`, `products` |
| **Products** | Grid or list of 40 products with search, category pills, a stock filter, sort, and In stock / Low / Out badges. A banner links to the products below their reorder level. | `products`, `categories` |
| **Customers** | Top cities by revenue, new vs returning split, and a searchable table of 900 customers with lifetime value. | `customers` |
| **Settings** | Profile form with Parsley validation, theme (light / dark / system), full or compact rupee amounts (₹1,24,500 or ₹1.2L), data source switch with a connection test, and a reset for local demo changes. | `user`, browser storage |

The top bar is shared by every page:

- search (press `/` to focus it)
- a theme toggle
- notifications with an unread count
- a user menu

The sidebar shows live counts of open orders and low-stock products, and a card showing how current the data is. The technical source name lives on Settings.

## What I changed from Mazer

| Area | Change |
| --- | --- |
| Branding | New name, logo and favicon (SVG), `web_title`, footer. Brand palette set through Mazer's own SCSS variables (`_variables.scss`, `themes/dark/_variables-dark.scss`) rather than by overriding classes: indigo primary `#4F46E5`, 12 px card radius, softer shadows, a darker muted text colour for 4.5:1 contrast. |
| Layout | Sidebar rebuilt from `sidebar-items.json` with 5 pages and count badges. `master.html` gained a sticky top bar, a skip link, a `<main>` landmark and page titles of the form `Orders · ShopPulse`. The theme switch moved from the sidebar to the top bar. |
| Theme | `dark.js` now supports light, dark and system, fires a `themechange` event and exposes `window.shopPulseTheme`, so charts re-colour without a reload. |
| Data | New `scripts/generate-data.mjs` (seeded, repeatable) writes `data.json` and `db.json`. New data layer in `services/api.js`. |
| Pages | Five new pages: `index.html` (replacing Mazer's demo dashboard), `orders.html`, `products.html`, `customers.html`, `settings.html`. Mazer's own component and form demo pages are still in `src/`, so its build and examples keep working, but they are no longer in the sidebar. |
| Styles | One new partial, `src/assets/scss/pages/_shoppulse.scss`, imported at the end of `_mazer.scss`. It holds the components Mazer does not have: KPI cards, status pills, drawer timeline, product cards, empty and error states, and datatable and Choices.js adaptations. |
| Tooling | `npm run data`, `npm run api`, a GitHub Pages workflow that replaces Mazer's demo deploy (Mazer's stale-issue bot was removed), and a Windows-safe `prettify` glob. |

Libraries Mazer already ships are reused: ApexCharts, simple-datatables, Choices.js, flatpickr, Parsley, Toastify and Bootstrap Icons. Day.js for dates was already a Mazer dependency. The one new package is json-server, for the mock API.

## Getting started

Requires Node 18 or newer.

```bash
npm install
npm run dev          # http://localhost:5173
```

To use the mock REST API instead of the static file:

```bash
npm run api          # json-server on http://localhost:3001
```

Then open **Settings → Data source**, choose *Mock REST API*, press **Test connection** and **Use this source**. To switch back, choose *Static data.json*.

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with Nunjucks templates |
| `npm run build` | Production build to `dist/` (relative paths, so it works from any sub-folder) |
| `npm run preview` | Serve `dist/` locally |
| `npm run data` | Regenerate `data.json` and `db.json` from the seed |
| `npm run api` | Copy `db.json` to `.data/db.json` and serve it with json-server on port 3001 |

Install with npm. `.npmrc` sets `legacy-peer-deps`, because Mazer's `vite-plugin-static-copy` pins an older Vite peer, and `ignore-scripts`, because a Mazer dependency runs a `husky install` that fails outside a git checkout. Mazer's `yarn.lock` is kept unchanged from upstream.

## Project structure

```
scripts/
  generate-data.mjs       seeded generator for data.json and db.json
  prepare-api.mjs         gives json-server a fresh working copy
db.json                   seed for the mock API (same data as data.json)
src/
  index.html  orders.html  products.html  customers.html  settings.html
  sidebar-items.json      sidebar menu (read by vite.config.js)
  layouts/master.html     top bar, scripts, page shell
  layouts/sidebar.html    brand, menu, count badges, data-source card
  assets/scss/pages/_shoppulse.scss
  assets/static/data/data.json
  assets/static/js/
    config.js             data source, API URL, demo switches
    services/api.js       loading, caching, derived views, writes
    utils/format.js       INR, numbers, dates, status labels
    utils/ui.js           skeleton / empty / error states, toasts
    utils/charts.js       ApexCharts defaults that follow the theme
    components/topbar.js  user, notifications, nav counts
    components/dark.js    theme preference
    pages/*.js            one module per page
docs/                     the brief, the plan, screenshots, Mazer's README
```

## How data binding works

Pages never fetch on their own. Each page module asks `services/api.js` for a ready-made view, then renders it into containers that already hold a skeleton of the right size:

```
data.json ─┐                         ┌─ getOverview(period) ─ pages/overview.js
           ├─ getData() ─ cache ─────┼─ getOrders(filters)  ─ pages/orders.js
json-server┘   (one request          ├─ getProducts()       ─ pages/products.js
 :3001          per page load)       ├─ getCustomers()      ─ pages/customers.js
                                     └─ getShell()          ─ components/topbar.js
```

```js
// services/api.js (simplified)
async function load() {
  if (CONFIG.source === "api") {
    const base = CONFIG.baseUrl
    const parts = await Promise.all(ENDPOINTS.map((key) => fetchJson(`${base}/${key}`)))
    return Object.fromEntries(ENDPOINTS.map((key, i) => [key, parts[i]]))
  }
  return fetchJson(CONFIG.dataUrl) // assets/static/data/data.json
}

export async function getData({ force = false } = {}) {
  if (force) cache = null
  return (cache ??= await load()) // the real code also shares one in-flight request
}
```

- **Derived numbers are computed, not stored.** KPIs, the trend, category totals, top products and "needs attention" are all calculated from the order list for the selected period, and compared with the period before it. Revenue is net of returns.
- **One source switch.** `CONFIG.source` is `"json"` or `"api"`. It can be changed in `config.js` or at runtime from Settings, which saves it in `localStorage`.
- **Writes.** Changing an order status or the profile sends a `PATCH` to json-server in API mode. In JSON mode the change is kept in `localStorage` and applied over the file on every load, so it survives navigation. Settings → *Reset demo data* clears it.
- **Three states everywhere.** `withStates(el, task)` in `utils/ui.js` shows the skeleton, then the content, an empty state with a way out (for example *Reset filters*), or an error with *Retry*. On the Overview a failed load is reported once at the top instead of in every card.
- **Shareable views.** Filters, the period and order searches live in the URL, for example `orders.html?status=stuck` or `products.html?stock=low`. Notifications and the attention list link straight to the filtered view.

### Try the UX states

Add one of these to any page URL:

- `?simulate=error` shows the error state.
- `?simulate=empty` shows the empty states.

## Data

`data.json` is generated by `npm run data` from a fixed seed, so every run produces the same file. It holds one year of activity, 1 Dec 2025 to 30 Nov 2026 (IST): 1,818 orders, 40 products, 900 customers and 6 categories. Orders follow a growth trend, weekly and seasonal patterns, and an age-based status. Recent orders are still pending or processing, older ones are delivered, and about 7% are returned.

| Key | Shape |
| --- | --- |
| `meta` | `{ brand, currency: "INR", generatedAt, seed, note }` |
| `user` | `{ name, email, role, avatar }` |
| `kpis` | `{ period, revenue: { value, previous }, orders, aov, returnRate }` (pre-computed for 30 days; the app recomputes for any period) |
| `revenueByMonth` | `[{ month: "2025-12", revenue, orders }]` |
| `categories` | `[{ id, name, revenue }]` |
| `products` | `[{ id: "P-1001", name, category, price, stock, reorderLevel, sold, rating, reviews, image }]` |
| `customers` | `[{ id: "C-2001", name, email, city, orders, lifetimeValue, firstOrder, lastOrder, segment }]` |
| `orders` | `[{ id: "ORD-49909", date, customerId, items: [{ productId, qty, price }], total, shipping, status, payment, city }]` |
| `notifications` | `[{ id, type, text, time, read, link }]` |

Money is stored as whole rupees and shown with Indian digit grouping (`Intl.NumberFormat("en-IN")`), with an optional compact form in lakh and crore. Dates use Day.js.

## Accessibility and responsiveness

- No horizontal scroll at 360, 768, 1024 or 1440 px. Wide tables scroll inside their card, and less important columns hide on small screens.
- Light and dark themes, checked for 4.5:1 text contrast. Status is never shown by colour alone: every pill carries its name as text.
- Keyboard support:
  - a skip link
  - visible focus rings
  - table rows that open with Enter or Space
  - focus returns to the row when the drawer closes
  - `/` focuses search
- Icon-only buttons have labels. Form errors sit under each field and are linked with `aria-describedby`.
- Loading containers set `aria-busy`, and filter results are announced through `aria-live`.
- Motion is reduced when the system asks for it.

## Assumptions and decisions

- **No layout reference or data file came with the brief**, so the product (ShopPulse), the schema and the data were designed for this task.
- **More data than first planned.** The plan suggested about 150 orders and 60 customers. That is too few for a 7-day vs 90-day comparison to mean anything, so the generator makes a full year: 1,818 orders and 900 customers. `data.json` is about 840 KB, which is fine for a demo.
- **The data ends on 30 Nov 2026.** Periods are measured back from the last order, not from today's date, so the dashboard never looks empty.
- **Mazer's demo pages were kept** rather than deleted, to keep the diff focused. They still build, and are reachable by URL.
- **Product photos** are 40 unbranded packshots generated with Google Gemini as five contact sheets, sliced into 800×600 WebP files (about 8 KB each) under `assets/static/images/products/`. The prompts and how the sheets were cut are in [docs/product-images.md](docs/product-images.md), and each image has a `.webp.json` file beside it with its exact prompt. If an image is missing, the card shows a neutral box icon instead of a broken image.

## Commit history

Work is split into small commits that follow the plan: setup, brand, layout, data layer, then one commit per page, the mock API, a polish pass and docs. Run `git log --oneline` to see them.

## Credits

- [Mazer](https://github.com/zuramai/mazer) by Ahmad Saugi (zuramai), MIT licence. The original README is kept in [docs/MAZER_README.md](docs/MAZER_README.md).
- [Bootstrap 5](https://getbootstrap.com), [Bootstrap Icons](https://icons.getbootstrap.com), [ApexCharts](https://apexcharts.com), [simple-datatables](https://github.com/fiduswriter/simple-datatables), [Choices.js](https://github.com/Choices-js/Choices), [flatpickr](https://flatpickr.js.org), [Parsley](https://parsleyjs.org), [Toastify](https://github.com/apvarun/toastify-js), [Day.js](https://day.js.org), [json-server](https://github.com/typicode/json-server).
- Nunito font via Mazer.
