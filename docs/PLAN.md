<!-- Text export of the planning doc (11 Dec 2026). Tables are flattened. -->

Mazer assignment: change plan and Claude 
Code spec
Dec 11, 2026  · Krishna
Goal and grading
We fork the Mazer Bootstrap 5 admin template and turn it into a branded, data-driven 
dashboard. Every number, chart and table loads from an external data.json  or a mock 
API, not from hard-coded HTML. This is "Task 3 – Front-End Skill Assessment". The brief 
asks for an adaptation of the existing codebase, not a dashboard built from scratch.
The evaluator grades on three things:
Understanding and modifying existing code: work inside Mazer's structure 
(templates, SCSS, sidebar JSON) instead of bolting on a separate app.
Binding frontend components to external data: KPI cards, charts and tables are 
rendered from JSON through a small data layer.
Mastery of Bootstrap 5, JS/ES6, responsiveness and integration: grid, utilities and 
components; modules, async/await and template literals; mobile-first layouts; light 
and dark mode.
We hand in:
A link to the forked GitHub repository
Clear, step-by-step commits
A README covering the changes, setup and logic
A live demo link on GitHub Pages (bonus, not required)
No layout reference or data.json  came with the brief. This plan therefore defines both. If 
the company supplies either one later, it replaces sections 3 and 5.
How Mazer is built
Mazer v2.3.1 is a multi-page static site. Vite 5 builds it, and the vite-plugin-nunjucks 
plugin renders the templates. Every .html  file at the top of src/  becomes its own page, 
so adding a page means adding a file. Facts below were checked against the repository on 
11 Dec 2026.
1 / 14

Path What it does We change it to
vite.config.js Picks up every src/*.html 
as an entry. Passes 
web_title , sidebarItems  
and isDev  into the 
templates. Copies 
node_modules  libraries into 
assets/extensions/ .
Set web_title  to the 
new brand name
src/layouts/master.html Base layout: sidebar include, 
burger button, content 
block, footer, script tags. 
Pages extend it with {% 
extends %} .
Add a topbar (search, 
theme toggle, user 
menu) and a {% block 
js %}  for module scripts
src/layouts/sidebar.html Renders the logo and the 
menu from sidebar-
items.json
Swap the logo; keep the 
JSON-driven menu
src/sidebar-items.json Menu tree (name, url, icon, 
submenu)
Replace the 70+ demo 
links with our 5–6 pages
src/index.html Demo dashboard with hard-
coded stats and a Profile 
Visit chart
Rebuild as our Overview 
page; all values filled by 
JS
src/assets/static/js/pages/dashboard.js ApexCharts options with 
hard-coded arrays
Replace with an ES 
module that fetches 
data
src/assets/scss/_variables.scss Bootstrap and Mazer 
variables; primary $blue: 
#435ebe
Brand colours
src/assets/scss/themes/dark/_variables-
dark.scss
Dark-theme variables (also 
uses #435ebe )
Matching dark brand 
colours
src/assets/static/js/components/dark.js , 
initTheme.js
Light/dark toggle saved in 
localStorage  under the 
theme  key
Reuse it; re-render 
charts when the theme 
changes
src/assets/static/ Copied as-is to 
dist/assets/static/
Holds data/data.json , 
our JS modules and the 
new logo
src/partials/footer.html "2023 © Mazer" footer Our brand, the year, and 
a credit line to Mazer 
(MIT)
2 / 14

The tools are already installed: npm run dev  starts Vite and npm run build  writes 
dist/ . These libraries ship with Mazer, so the only new dependency is json-server for the 
mock API: ApexCharts, simple-datatables, Choices.js, Flatpickr, SweetAlert2, Toastify, 
Day.js and Bootstrap Icons.
Demo pages we leave out of the menu (components, forms, editors, maps) stay in the 
repo unless removing them is simple. Deleting 70 files makes a noisy diff; the README 
says they were kept on purpose.
Product concept: ShopPulse
We build ShopPulse, an operations dashboard for a mid-sized Indian D2C e-commerce 
brand. One coherent domain makes the data realistic and the work read like a real 
product, not a reskinned demo. The name and domain are placeholders that can be 
swapped before work starts; the open question is whether the user prefers another 
domain, such as quick-commerce delivery ops.
The user is an operations or growth manager who opens the dashboard each morning to 
answer four questions:
1. How did revenue, orders, average order value and returns move against last period?
2. Which categories, products and cities are driving the change?
3. Which orders are stuck (pending, delayed, returned) and need action?
4. Which products are low on stock?
Conventions: currency is INR, shown with Indian digit grouping (₹12,34,567) through 
Intl.NumberFormat('en-IN') . Dates come from Day.js. The data covers the last 12 
months up to 30 Nov 2026.
Change list
There are 24 changes: 14 must-haves that meet the brief, 6 should-haves that make it 
stand out, and 4 bonuses for time left over. Build them in table order, because later rows 
depend on earlier ones.
# Change Area Priority
1 Fork and clone the repo, run npm install  and npm 
run dev , and confirm the build is clean
Setup Must
3 / 14

# Change Area Priority
2 Rebrand: ShopPulse name in web_title , new SVG 
logo and favicon, updated footer
Theme Must
3 New brand palette in _variables.scss  and 
_variables-dark.scss  (primary, success, 
warning, danger)
Theme Must
4 Replace sidebar-items.json  with ShopPulse 
pages: Overview, Orders, Products, Customers, 
Settings
Layout Must
5 Add a topbar to master.html : page title, global 
search box, light/dark toggle, notifications 
dropdown, user avatar menu
Layout Must
6 Create src/assets/static/data/data.json 
following the schema in the next section
Data Must
7 Write assets/static/js/services/api.js : one 
getData()  with caching, one switch for JSON or 
mock API, and errors handled
Data Must
8 Write assets/static/js/utils/format.js : INR 
currency, numbers, percentages, dates, status-
badge mapping
Data Must
9 Overview page (index.html ): 4 KPI cards with 
change against last period, revenue trend chart, 
category donut, top products list, recent orders 
table
Pages Must
10 Orders page (orders.html ): data table with 
search, status filter, date-range filter, sort and 
pagination
Pages Must
11 Products page (products.html ): card/grid view 
with category filter, stock badges, low-stock alert
Pages Must
12 Loading skeletons (Bootstrap placeholders), 
empty states and an error state with a Retry button 
on every data component
UX Must
4 / 14

# Change Area Priority
13 Responsive check at 360, 768, 1024 and 1440 px; fix 
any overflow (tables scroll horizontally, cards 
stack)
Quality Must
14 README: overview, screenshots, setup, folder 
structure, data-binding logic, schema, list of 
changes, credits
Docs Must
15 Order detail drawer: click a row to open a 
Bootstrap offcanvas with items, customer, timeline 
and status
Pages Should
16 Customers page (customers.html ): table plus a 
city-wise bar chart and new-vs-returning split
Pages Should
17 Charts follow dark mode: re-render ApexCharts 
with theme colours when the theme toggles
UX Should
18 Global date-range filter (7 days, 30 days, 90 days, 12 
months) on Overview that recomputes KPIs and 
charts on the client
Data Should
19 Mock REST API through json-server  (npm run 
api ), with endpoints /kpis , /orders , 
/products , /customers ; turned on with one 
setting
Data Should
20 CSV export of the filtered orders table Pages Should
21 Settings page: profile form with Parsley validation, 
theme preference, currency display; saved to 
localStorage
Pages Bonus
22 Toast notifications (Toastify) for actions such as 
status updates and exports
UX Bonus
23 GitHub Pages deploy through a GitHub Actions 
workflow and a live demo link in the README
Delivery Bonus
24 Accessibility pass: aria labels on icon buttons, 
focus states, colour contrast of at least 4.5:1
Quality Bonus
5 / 14

Out of scope: a real backend, authentication and payments. The Mazer login page can be 
restyled but is not wired up.
Data layer and data.json schema
One file, data.json , holds all the data, and pages only ever read it through api.js . A 
page therefore never knows whether its data came from a static file or a mock API.
How data reaches a component:
1. The page script (for example pages/overview.js , loaded with type="module" ) calls 
api.getOverview() .
2. api.js  reads CONFIG.source . With "json"  it fetches 
assets/static/data/data.json  once, caches it in memory, and returns the slice the 
page needs. With "api"  it calls CONFIG.baseUrl + '/kpis'  and the other endpoints 
on the json-server mock.
3. The page renders the result with template literals into the containers in its HTML. 
ApexCharts and simple-datatables are given arrays built from the data.
4. Every call is wrapped in try/catch. The skeleton shows before the call, and on failure 
the component shows an error card with a Retry button that calls the render function 
again.
Use relative paths (assets/static/data/data.json ), not /assets/... . Vite's base: 
'./'  means absolute paths break on GitHub Pages.
Schema (top-level keys; the orders  array drives most aggregates):
6 / 14

{ 
  "meta": { "brand": "ShopPulse", "currency": "INR", "generatedAt": "2026-11-
30" }, 
  "user": { "name": "Krishna Mondal", "role": "Ops Manager", "avatar": 
"assets/static/images/faces/1.jpg" }, 
  "kpis": { 
    "revenue":   { "value": 4825000, "previous": 4310000 }, 
    "orders":    { "value": 3120,    "previous": 2890 }, 
    "aov":       { "value": 1546,    "previous": 1491 }, 
    "returnRate":{ "value": 0.064,   "previous": 0.071 } 
  }, 
  "revenueByMonth": [ { "month": "2025-12", "revenue": 3520000, "orders": 
2410 } ], 
  "categories": [ { "id": "skincare", "name": "Skincare", "revenue": 1620000 
} ], 
  "products": [ { "id": "P-1001", "name": "Vitamin C Serum 30ml", "category": 
"skincare", "price": 699, "stock": 42, "reorderLevel": 50, "sold": 812, 
"rating": 4.4, "image": "assets/static/images/samples/..." } ], 
  "customers": [ { "id": "C-2001", "name": "Aisha Khan", "city": "Mumbai", 
"orders": 6, "lifetimeValue": 9340, "firstOrder": "2025-03-14", "segment": 
"returning" } ], 
  "orders": [ { "id": "ORD-50231", "date": "2026-11-28T10:42:00+05:30", 
"customerId": "C-2001", "items": [ { "productId": "P-1001", "qty": 2, 
"price": 699 } ], "total": 1398, "status": "shipped", "payment": "UPI", 
"city": "Mumbai" } ], 
  "notifications": [ { "id": 1, "type": "stock", "text": "Vitamin C Serum 
below reorder level", "time": "2026-11-30T09:00:00+05:30" } ] 
}
Data volume: 12 months of revenueByMonth , 6 categories, about 40 products, about 60 
customers, about 150 orders across all five statuses (pending , processing , shipped , 
delivered , returned ), and 5 notifications. A small seeded Node script 
(scripts/generate-data.mjs ) creates the file, so the numbers stay consistent. For 
example, KPI totals should match the sum of the orders.
The json-server mock (db.json  at the repo root, generated from the same script) serves 
GET /kpis , /revenueByMonth , /categories , /products , /customers , /orders?
status=shipped&_sort=date&_order=desc , and PATCH /orders/:id  for status updates.
7 / 14

Page specs
Each page is a Nunjucks file in src/  that extends layouts/master.html , plus one ES 
module in assets/static/js/pages/ . The HTML holds only empty containers with ids 
and skeleton placeholders; the module fills them.
Overview (index.html , pages/overview.js )
Header row: "Good morning, {user.name}", the date of the latest data, and a period 
selector (7D / 30D / 90D / 12M, a Bootstrap button group).
KPI row: 4 cards (Revenue, Orders, AOV, Return rate), each in col-6 col-lg-3 . Each 
shows the value, a change percentage with an up/down Bootstrap icon, green or red, 
and a sparkline. A lower return rate counts as good, so its colours are reversed.
Revenue trend: ApexCharts area chart of revenue (bars for orders on a second axis), 
in col-12 col-xl-8 .
Sales by category: ApexCharts donut, in col-12 col-xl-4 .
Top 5 products: list group with image, name, units sold and revenue.
Recent orders: the latest 8 orders in a table with status badges and a "View all" link to 
Orders.
Low stock alert: a warning card listing products where stock < reorderLevel .
Orders (orders.html , pages/orders.js )
simple-datatables table with columns Order ID, Date, Customer, City, Items, Total, 
Payment, Status.
Filters above the table: a status select (Choices.js), a date range (Flatpickr in range 
mode) and a Reset button. Filtering happens in JS, and the table rebuilds from the 
filtered array.
A summary strip shows the count and total value of the filtered orders.
Clicking a row opens an offcanvas with the line items, customer card, a status timeline 
and a "Mark as shipped" button. With the API source the button sends a PATCH; with 
the JSON source it updates in memory and shows a toast.
An Export CSV button exports the filtered rows.
8 / 14

Products ( products.html , pages/products.js )
A grid of cards (row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xxl-4 ) with 
image, name, category, price, rating, units sold and a stock badge (In stock / Low / 
Out).
Search by name, category pills and sort (price, best-selling).
A grid/list view toggle, remembered in localStorage .
Customers (customers.html , pages/customers.js )
A table of customers with lifetime value and order count, sortable.
A bar chart of the top 8 cities by revenue and a donut of new vs returning customers.
Settings (settings.html , pages/settings.js ) — bonus
A profile form (name, email, role) with Parsley validation, theme preference (light / 
dark / system) and a data-source switch (JSON / mock API). All are saved to 
localStorage  and applied on load.
Shared modules
services/api.js : getData , getOverview(period) , getOrders(filters) , 
getProducts , getCustomers , updateOrderStatus(id, status) .
utils/format.js : formatINR , formatNumber , formatPct , formatDate , 
statusBadge(status) .
utils/ui.js : showSkeleton(el) , showError(el, retryFn) , showEmpty(el, 
message) , toast(msg, type) .
utils/charts.js : themeColors()  reads CSS variables. renderChart(el, options) 
keeps a registry, so a MutationObserver on the data-bs-theme  attribute can re-
render every chart when the theme changes.
The only new dependency is json-server  as a dev dependency for the mock API. 
Everything else already ships with Mazer.
Theme, responsiveness and UX states
The new look comes from Sass variables and a few component overrides. The compiled 
CSS and Bootstrap's own files stay untouched, which shows the evaluator we understand 
Mazer's theming.
9 / 14

Brand palette (proposed; can be changed):
Token Light Dark Use
Primary #4F46E5 (indigo) #818CF8 Buttons, active sidebar item, main chart series
Success #16A34A #4ADE80 Positive change, delivered
Warning #F59E0B #FBBF24 Low stock, pending
Danger #DC2626 #F87171 Negative change, returned
Info #0EA5E9 #38BDF8 Processing, notifications
Change $blue  and the primary entries in _variables.scss , plus the hard-coded 
#435ebe  in $alert-colors . Mirror the changes in themes/dark/_variables-
dark.scss .
Keep the Nunito font that Mazer already uses. Card radius is 12px, with a softer 
shadow added in a new scss/pages/_shoppulse.scss  partial.
KPI icon tiles reuse Mazer's .stats-icon  classes with the new colours.
Responsiveness:
Use the Bootstrap 5 grid with mobile-first column classes; no fixed pixel widths on 
containers.
Below xl , the sidebar collapses behind the burger button (Mazer's existing 
behaviour; keep it working).
Tables sit in .table-responsive . On narrow screens, low-priority columns get d-
none d-md-table-cell .
Charts use width: '100%'  and set their height per breakpoint.
Check the four widths 360, 768, 1024 and 1440 px in DevTools, and add screenshots to 
the README.
States on every data component:
Loading: Bootstrap .placeholder-glow  skeletons the same size as the final content, 
so the layout does not jump.
Empty: an icon, one line of text and a reset action (for example "No orders match 
these filters").
Error: an alert card with the message and a Retry button. Test it by renaming 
data.json  once.
10 / 14

Dark mode: reuse Mazer's toggle (dark.js , localStorage  key theme ). Charts read 
their colours from CSS variables and re-render when data-bs-theme  changes, so no 
chart stays white on a dark page.
Commit plan and README
Aim for 13 commits plus one bonus deploy commit, each a single logical change that builds 
and runs on its own. The evaluator reads the history to see how we worked. Use the 
Conventional Commits style (feat: , style: , refactor: , docs: , chore: ).
1. chore: set up ShopPulse project from Mazer fork : update the name, web_title 
and footer
2. style: apply ShopPulse brand palette and logo
3. feat(layout): replace sidebar menu with ShopPulse pages
4. feat(layout): add topbar with search, theme toggle and user menu
5. feat(data): add data generator script and data.json
6. feat(data): add api service, formatters and UI state helpers
7. feat(overview): bind KPI cards and charts to data
8. feat(orders): data-driven orders table with filters and detail drawer
9. feat(products): product grid with search, filters and stock badges
10. feat(customers): customers table and city chart
11. feat(data): add json-server mock API and source switch
12. fix: responsive and dark-mode fixes across pages
13. docs: add README with setup, architecture and screenshots
14. ci: deploy to GitHub Pages  (bonus)
The README replaces Mazer's original one, which moves to docs/MAZER_README.md . Its 
sections:
ShopPulse: a one-line pitch, a live demo link and a hero screenshot
What I changed: a table grouped by Theme, Layout, Data, Pages and UX that links to 
the files
Tech stack: Mazer 2.3.1, Bootstrap 5.3, Vite 5, Nunjucks, ApexCharts, simple-
datatables, json-server
Getting started: npm install , npm run dev , npm run api  (optional), npm run 
build , and how to switch the data source
11 / 14

Project structure: a tree of the files we added or changed
How data binding works: the 4-step flow from the data layer section, plus a short 
code snippet of api.js
Data schema: the data.json  keys and how to regenerate the data
Responsiveness and dark mode: screenshots at mobile, tablet and desktop widths, in 
light and dark
Assumptions and next steps: no layout reference was supplied, a fictional brand, 
ideas for a real backend
Credits: Mazer by zuramai (MIT licence)
Acceptance checklist
The submission is ready when every box below is ticked. Check each item in the browser 
itself; the code alone is not proof.
npm install && npm run dev  works on a fresh clone, and npm run build  finishes 
without errors
The browser console shows no errors on any ShopPulse page, in dev or in the built 
dist/
Searching src/index.html , orders.html , products.html  and customers.html 
finds no hard-coded business numbers; all of them come from data.json
Changing one value in data.json  and reloading changes the UI
The data source switches between JSON and the mock API with one setting, and both 
work
Each data component shows a skeleton on load, an empty state and an error state 
with Retry
Filters, search, sort and pagination work on Orders; the detail drawer opens and 
closes with the keyboard as well as the mouse
Layout holds at 360, 768, 1024 and 1440 px, with no horizontal page scroll
Dark mode looks right on every page, including the charts
Sidebar links all work, and the active item is highlighted
The brand is consistent everywhere: no leftover "Mazer" in titles, logo or footer 
except the credit line
The README is complete with screenshots; the commit history is clean; the repo is 
public
12 / 14

Bonus: the GitHub Pages demo link works
Prompt for Claude Code
Export this doc as Markdown, save it in the cloned fork as docs/PLAN.md , then paste the 
prompt below into Claude Code from the repo root. Working in phases with a review stop 
after each one keeps the commits clean and lets you check the UI as it changes.
You are working in my fork of the Mazer admin template (Bootstrap 5.3, Vite 
5, Nunjucks). 
The full spec is in docs/PLAN.md. Read it completely before changing 
anything. 
Goal: turn Mazer into "ShopPulse", a data-driven D2C e-commerce operations 
dashboard, 
for a front-end skill assessment. The evaluator grades how well I modify 
existing code, 
bind components to external data, and use Bootstrap 5, ES6 and responsive 
design. 
Rules: 
- Work inside Mazer's structure: Nunjucks pages in src/ extending 
layouts/master.html, 
  sidebar from src/sidebar-items.json, Sass variables in src/assets/scss. 
  Do not edit node_modules or the compiled CSS. 
- No hard-coded business numbers in HTML. All data comes from 
  src/assets/static/data/data.json through assets/static/js/services/api.js. 
- Use ES modules (type="module"), async/await and template literals. No 
jQuery for new code. 
- Use relative asset paths (assets/...), never /assets/..., because vite base 
is './'. 
- Reuse the libraries Mazer already ships (ApexCharts, simple-datatables, 
Choices.js, 
  Flatpickr, Toastify, Parsley). The only new dependency allowed is json-
server as a dev dependency. 
- Every data component needs loading, empty and error (with Retry) states. 
- Mobile-first: check 360 / 768 / 1024 / 1440 px. Charts must follow dark 
mode. 
- Commit after each step using the commit messages in the Commit plan section 
of PLAN.md. 
  Never commit node_modules or dist. 
13 / 14

Work in phases and STOP after each phase so I can review in the browser: 
1. Setup + branding + palette + sidebar + topbar (change list rows 1-5). 
2. Data: generator script, data.json, api.js, format.js, ui.js, charts.js 
(rows 6-8). 
3. Overview page (row 9 plus period filter, row 18). 
4. Orders page with filters, drawer and CSV export (rows 10, 15, 20). 
5. Products and Customers pages (rows 11, 16). 
6. Mock API with json-server and the source switch (row 19). 
7. UX states, dark-mode charts and responsive pass (rows 12, 13, 17). 
8. README (row 14), then the bonus rows (21-24) if I say go. 
At the end of each phase: run npm run build, fix all errors, list what 
changed, 
and tell me what to check in the browser. Start with phase 1.
Before starting:
1. Fork https://github.com/zuramai/mazer on GitHub (Fork button, under your own 
account).
2. git clone https://github.com/<your-username>/mazer.git shoppulse && cd 
shoppulse && npm install  (Mazer ships a yarn.lock ; npm works, or use yarn ).
3. Save this doc as docs/PLAN.md , start Claude Code in that folder and paste the 
prompt.
4. After each phase, run npm run dev , check the page, then tell Claude Code to 
continue.
14 / 14
