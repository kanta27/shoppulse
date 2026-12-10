---
version: 1
slug: "src-index-html"
primary_target: "src/index.html"
related_targets: ["src/orders.html","src/products.html","src/customers.html","src/settings.html"]
---

Scope: ShopPulse admin app (Overview, Orders, Products, Customers, Settings). Mode: Operate. Build path: code-led.

Audience/job: D2C ops/growth manager's morning check: KPIs vs last period, drivers, stuck orders, low stock.
Constraints: inside Mazer (Nunjucks, SCSS variables, sidebar JSON), Bootstrap 5.3, data only from data.json via api.js, light + dark.

## Direction contract

THESIS: A morning briefing, not a template gallery. Each page answers one of the manager's questions in reading order, and action items (stuck orders, low stock) sit beside the numbers instead of below the fold. Refuses Mazer's demo default of decorative stat tiles and filler widgets.

OWN-WORLD: Restrained. Cool indigo-tinted neutrals (#F5F6FB ground, white cards, #1E1B4B-ish ink), indigo #4F46E5 only for primary action, active nav and the main series. Status colours do real jobs (pending amber, processing sky, shipped indigo, delivered green, returned red) as tinted pills with a dot. 12px radius, hairline borders plus one soft offset shadow. Nunito, tabular numerals on every figure.

STORY: Manager sees revenue/orders/AOV/returns with deltas, scans the trend and category mix, opens a stuck order in the drawer and marks it shipped, then checks low stock.

FIRST VIEWPORT: Topbar (page title, search, theme, notifications, avatar). Greeting row with data date and 7D/30D/90D/12M segmented control right. Four KPI cards in one row at lg, value large, delta pill, sparkline. Below: revenue trend (8 col) beside a needs-attention panel (stuck orders + low stock counts) at xl.

FORM: Operate dashboard, top bar + side nav. seed: none (pinned) — "Primary #4F46E5 (indigo)… Keep the Nunito font… Card radius is 12px" and, for the first surface, change-plan step 9: "4 KPI cards with…" sparklines and deltas, a revenue trend, category split, top products, low stock and recent orders (docs/PLAN.md).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
