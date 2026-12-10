# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Operations and growth managers at a mid-sized Indian D2C e-commerce brand (skincare, haircare, wellness, home). They open the dashboard each morning, usually on a laptop and sometimes on a phone, to answer four questions:

1. How did revenue, orders, average order value and returns move against the last period?
2. Which categories, products and cities are driving the change?
3. Which orders are stuck (pending, delayed, returned) and need action?
4. Which products are low on stock?

Secondary audience: the evaluator of "Task 3 – Front-End Skill Assessment", who reads the code, the commit history and the README.

## Product Purpose

ShopPulse turns the Mazer Bootstrap 5 admin template into a branded, data-driven operations dashboard. Every number, chart and table loads from `data.json` (or a json-server mock API) through a small data layer; nothing business-related is hard-coded in HTML. Success means the manager gets the four answers in under a minute, and the evaluator sees a careful adaptation of an existing codebase.

## Positioning

An adaptation, not a rebuild: it works inside Mazer's Nunjucks templates, SCSS variables and JSON-driven sidebar, and binds every component to external data with loading, empty and error states.

## Operating Context

- Morning check-in ritual; scanning KPIs first, then drilling into stuck orders and low stock.
- Indian conventions: INR with Indian digit grouping (₹12,34,567), Indian cities, UPI / COD / card payments.
- Data window: 12 months up to 30 Nov 2026.

## Capabilities and Constraints

- Stack: Mazer 2.3.1, Bootstrap 5.3, Vite 5, vite-plugin-nunjucks, ApexCharts, simple-datatables, Choices.js, Flatpickr, Toastify, Parsley, Day.js. Only new dependency: json-server (dev).
- Pages: Overview, Orders, Products, Customers, Settings.
- Data source switch: static JSON or mock REST API, one setting.
- Relative asset paths only (Vite `base: './'`, GitHub Pages).
- Out of scope: real backend, authentication, payments.
- Order status vocabulary: pending, processing, shipped, delivered, returned.

## Brand Commitments

- Name: ShopPulse (fictional brand). Credit line to Mazer by zuramai (MIT) stays in the footer.
- Spec pins: primary indigo #4F46E5 (dark #818CF8), success #16A34A, warning #F59E0B, danger #DC2626, info #0EA5E9; Nunito font kept; 12px card radius.

## Evidence on Hand

- All data is synthetic, produced by a seeded generator script. No real customers, testimonials or metrics; do not present the data as real.
- Spec: `docs/PLAN.md`.

## Product Principles

1. Data first: every figure is traceable to `data.json`.
2. Answer the morning questions in order of urgency; stuck orders and low stock are action items, not decoration.
3. Respect Mazer: change through variables, templates and partials, not by bolting on a separate app.
4. Every data component has loading, empty and error states.

## Accessibility & Inclusion

Target WCAG AA: aria labels on icon buttons, visible focus states, text contrast of at least 4.5:1 in light and dark mode, keyboard-operable drawer and menus.
