---
name: ShopPulse
description: A morning operations briefing for a D2C brand, built inside the Mazer Bootstrap 5.3 admin.
colors:
  primary: "#4F46E5"
  primary-dark: "#818CF8"
  primary-deep: "#3730A3"
  primary-wash: "#EEF0FD"
  ground: "#F5F6FB"
  card: "#FFFFFF"
  surface-2: "#F0F1F8"
  line: "#E6E8F2"
  ink: "#1E1B3A"
  body-text: "#4B5468"
  muted: "#5B6478"
  nav-ink: "#312E5A"
  ground-dark: "#11121F"
  card-dark: "#191A2B"
  surface-2-dark: "#202238"
  line-dark: "rgba(255, 255, 255, 0.08)"
  ink-dark: "#FFFFFF"
  body-text-dark: "#C2C2D9"
  muted-dark: "#9CA3C0"
  success: "#16A34A"
  success-dark: "#4ADE80"
  warning: "#F59E0B"
  warning-dark: "#FBBF24"
  danger: "#DC2626"
  danger-dark: "#F87171"
  info: "#0EA5E9"
  info-dark: "#38BDF8"
  pending-bg: "#FEF3C7"
  pending-text: "#92400E"
  pending-dot: "#D97706"
  processing-bg: "#E0F2FE"
  processing-text: "#075985"
  processing-dot: "#0284C7"
  shipped-bg: "#EEF0FD"
  shipped-text: "#3730A3"
  delivered-bg: "#DCFCE7"
  delivered-text: "#166534"
  returned-bg: "#FEE2E2"
  returned-text: "#991B1B"
  pending-text-dark: "#FCD34D"
  processing-text-dark: "#7DD3FC"
  shipped-text-dark: "#C7D2FE"
  delivered-text-dark: "#86EFAC"
  returned-text-dark: "#FCA5A5"
  good-text: "#15803D"
  bad-text: "#B91C1C"
  chart-magenta: "#C026D3"
  chart-teal: "#0D9488"
  chart-slate: "#64748B"
  chart-lavender: "#A5B4FC"
  chart-magenta-dark: "#F0ABFC"
  chart-teal-dark: "#5EEAD4"
  chart-slate-dark: "#94A3B8"
  chart-lavender-dark: "#C7D2FE"
  toast-bg: "#1E1B3A"
  toast-bg-dark: "#2A2C48"
typography:
  display:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontSize: "clamp(1.35rem, 1.1rem + .9vw, 1.85rem)"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  headline:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontSize: "1.6rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  title-page:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.2
  title:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 800
    lineHeight: 1.2
  body:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  label:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 700
    lineHeight: 1.5
  label-sm:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 700
    lineHeight: 1.5
rounded:
  xs: "6px"
  sm: "8px"
  md: "12px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "16px"
  "4": "24px"
  "5": "48px"
  card-pad: "24px"
  gutter: "24px"
components:
  card:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.md}"
    padding: "20px 24px 24px"
  card-dark:
    backgroundColor: "{colors.card-dark}"
    rounded: "{rounded.md}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.card}"
    padding: "6px 12px"
  button-primary-dark:
    backgroundColor: "{colors.primary-dark}"
    textColor: "{colors.ground-dark}"
  nav-link-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.card}"
    rounded: "{rounded.sm}"
    padding: "10px 14px"
  nav-link-active-dark:
    backgroundColor: "{colors.primary-dark}"
    textColor: "{colors.ground-dark}"
  segmented-option-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.card}"
    rounded: "{rounded.pill}"
    padding: "6px 14px"
  kpi-value:
    textColor: "{colors.ink}"
    typography: "{typography.display}"
  status-pending:
    backgroundColor: "{colors.pending-bg}"
    textColor: "{colors.pending-text}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
  status-processing:
    backgroundColor: "{colors.processing-bg}"
    textColor: "{colors.processing-text}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
  status-shipped:
    backgroundColor: "{colors.shipped-bg}"
    textColor: "{colors.shipped-text}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
  status-delivered:
    backgroundColor: "{colors.delivered-bg}"
    textColor: "{colors.delivered-text}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
  status-returned:
    backgroundColor: "{colors.returned-bg}"
    textColor: "{colors.returned-text}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
  delta-good:
    textColor: "{colors.good-text}"
    rounded: "{rounded.pill}"
    padding: "2px 7px"
  delta-bad:
    textColor: "{colors.bad-text}"
    rounded: "{rounded.pill}"
    padding: "2px 7px"
  delta-flat:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.muted}"
    rounded: "{rounded.pill}"
    padding: "2px 7px"
  banner-warn:
    backgroundColor: "{colors.pending-bg}"
    textColor: "{colors.pending-text}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
  search-field:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.pill}"
    height: "40px"
  toast:
    backgroundColor: "{colors.toast-bg}"
    textColor: "{colors.card}"
    rounded: "{rounded.sm}"
    padding: "12px 16px"
---

# Design System: ShopPulse

## Overview

**Creative North Star: "The Morning Briefing"**

ShopPulse is read once each morning, top to bottom, by a manager who wants four answers fast: how the numbers moved, what drove it, which orders are stuck, what is running out. The system is restrained on purpose. The ground is a cool indigo-tinted paper, cards are white, and the ink is a deep indigo-black. Indigo itself appears only where it means "this is the one": the primary action, the active nav item, the selected period, and the main data series. Everything else is quiet so that the few colours that carry meaning (status, deltas, warnings) are read as signals, not decoration.

Density is moderate: generous card padding (24px), one 24px rhythm between cards, and figures set large and heavy in tabular numerals. Action items sit beside the numbers rather than below them. The system is an adaptation of Mazer, not a replacement: every colour change goes through Mazer's Sass variables, and the ShopPulse component layer (`src/assets/scss/pages/_shoppulse.scss`) compiles twice, once per theme, so light and dark are generated from the same rules.

**Key Characteristics:**
- Cool indigo-tinted neutrals; indigo reserved for primary action, active state and the main series.
- Status colour does a job: five order states, each a tinted pill with a dot.
- Nunito throughout, weight 800 for titles and figures, tabular numerals on every number.
- 12px cards with a hairline border and one soft two-layer shadow.
- Every data region has loading, empty and error states.
- Light and dark from one source; charts re-theme live.

## Colors

A cool, low-chroma neutral set carrying one indigo accent and a disciplined status palette.

### Primary
- **Briefing Indigo** (light `primary`, dark `primary-dark`): primary buttons, the active sidebar item, the checked segmented option and filter pill, pagination active page, focus outlines, links, the top-products bar fill, timeline "done" dots, and the first chart series. In dark mode the accent lightens to the 400 step and anything sitting *on* it switches to dark ink (`ground-dark`) to hold 4.5:1.
- **Deep Indigo** (`primary-deep`): the Shipped pill text; the indigo for text that must sit on a pale indigo wash.
- **Indigo Wash** (`primary-wash`): sidebar hover background and the Shipped pill fill. Tinted icon tiles use the primary at 10% (16% in dark).

### Status
Each order status owns a fill, a text colour and a dot, defined once in the `$sp-status` map. Light fills are pale tints; dark fills are the 400-step hue at 15 to 18% alpha over the card, with 300-step text.
- **Pending, Amber** (`pending-*`): waiting on the merchant. Also reused for "low stock", the low-stock banner and the warning nav count, because all mean "act soon".
- **Processing, Sky** (`processing-*`): being packed.
- **Shipped, Indigo** (`shipped-*`): in transit.
- **Delivered, Green** (`delivered-*`): done. Reused for "in stock".
- **Returned, Red** (`returned-*`): came back. Reused for "out of stock".
- **Good / Bad deltas** (`good-text`, `bad-text`): KPI change pills use green or red text on the success or danger hue at 13 to 14% alpha. Which direction is "good" depends on the metric (a falling return rate is good).

### Chart categorical
- **Magenta, Teal, Slate, Lavender** (`chart-*`, with `-dark` variants): series 3 to 6 for categorical charts, after indigo and sky. Exposed as `--sp-chart-3..6` and read by `utils/charts.js`.

### Neutral
- **Morning Paper** (`ground` / `ground-dark`): page background. Also the translucent sticky topbar at 86% with a 10px blur.
- **Card White** (`card` / `card-dark`): cards, sidebar, drawer, dropdowns, search field.
- **Recessed Surface** (`surface-2` / `surface-2-dark`): row hover, list hover, skeleton and thumbnail backgrounds, summary strips, the flat delta, the sample-data card.
- **Hairline** (`line` / `line-dark`): every card border, table rule, list divider and topbar bottom edge.
- **Indigo Ink** (`ink` / `ink-dark`): headings, card titles, KPI values, order IDs, brand name.
- **Body Slate** (`body-text` / `body-text-dark`): running text and table cells.
- **Muted Slate** (`muted` / `muted-dark`): labels, captions, table headers, chart axes, icons in nav. Chosen at 5.9:1 on white; Mazer's original muted grey failed contrast.
- **Nav Ink** (`nav-ink`): sidebar link text in light mode.

### Named Rules
**The One Indigo Rule.** Indigo marks the single selected or primary thing in a region: the active nav item, the chosen period, the primary button, the main series. If two indigo blocks compete in one card, one of them is wrong.

**The Signal Rule.** Amber, green and red mean pending/low, done/healthy and returned/bad, everywhere. They never decorate, never tint KPI icons, and never appear as categories in a chart.

**The Same-Source Rule.** Theme colour comes only from Sass variables compiled per theme and the `--sp-*` custom properties derived from them. No per-page hex values; status hues live only in `$sp-status`.

## Typography

**Display Font:** Nunito (with system-ui, sans-serif)
**Body Font:** Nunito (with system-ui, sans-serif)

**Character:** One rounded humanist family carries everything; hierarchy comes from weight (400 body, 700 labels, 800 titles and figures) and size steps of roughly 1.25x, not from a second face.

### Hierarchy
- **Display** (800, `clamp(1.35rem, 1.1rem + .9vw, 1.85rem)`, about 29.6px at 1440, line-height 1.15, -0.02em): KPI values only.
- **Headline** (800, 1.6rem / 25.6px, -0.01em): the greeting line on Overview.
- **Page title** (800, 1.25rem / 20px): the topbar page title; drops to 1.125rem below 400px and truncates with an ellipsis only there.
- **Title** (800, 1.05rem / 16.8px): card titles. Product names use 1rem/800; product price 1.15rem/800; attention counts 1.5rem/800; drawer section heads 0.85rem/800 in muted.
- **Body** (400, 1rem / 16px, line-height 1.5): text, table cells, list rows.
- **Label** (700, 0.9rem): KPI labels, segmented options (0.875rem), filter pills (0.85rem).
- **Label small** (700 to 800, 0.75 to 0.78rem): status and stock pills, delta pills, table headers, nav counts, sidebar section titles.

### Named Rules
**The Tabular Figures Rule.** `font-variant-numeric: tabular-nums` is set on `body`; every figure aligns in columns. Money is INR with Indian grouping (₹12,34,567) via `utils/format.js`; chart axes use the compact form.

**The Weight-Not-Face Rule.** Hierarchy is built with Nunito weights 400/700/800. Don't add a display face or uppercase tracked labels.

## Layout

Mazer's fixed left sidebar plus a main column. The main column opens with a sticky topbar (page title, search, theme toggle, notifications, user), then the page body on Bootstrap's 12-column grid with 24px gutters and a 24px bottom margin on every card.

- **Overview reading order:** greeting row with data date and the 7D/30D/90D/12M segmented control; four KPI cards (`col-6 col-lg-3`); revenue trend (`col-xl-8`) beside Needs attention (`col-xl-4`); category split, top products and low stock (`col-md-6 col-xl-4`); recent orders full width.
- **Rows that share a line end together:** cards in a row use `.sp-fill` / `.sp-kpi` height so their bottoms align.
- **Breakpoints:** Bootstrap's sm 576, md 768, lg 992, xl 1200, xxl 1400, plus a 400px step for small phones. Verified at 360, 768, 1024 and 1440.
- **Below 768px:** main padding drops to 16px and the topbar to 10px 16px; charts take their mobile height via `chartHeight()`.
- **Below 400px:** topbar gap and icon buttons tighten; the page title may truncate.
- **Tables scroll inside their card** (`.table-responsive`, datatable container `overflow-x: auto`); the page itself never scrolls sideways. Datatable pagers wrap.
- **Products grid:** 1, 2, 3 and 4 columns at xs, sm, lg and xxl, with a list view toggle.
- **Spacing rhythm:** Bootstrap spacers (4, 8, 16, 24, 48px). Card padding 20px top, 24px sides and bottom; KPI cards 20px.

## Elevation & Depth

A hybrid: hairline borders define every surface, and one soft two-layer shadow lifts cards off the ground. Depth is otherwise tonal (ground, card, recessed surface). The topbar separates by translucency and blur rather than shadow.

### Shadow Vocabulary
- **Card rest** (`0 1px 2px rgba(30,27,75,.04), 0 6px 16px -4px rgba(30,27,75,.08)`; dark `0 1px 2px rgba(0,0,0,.3), 0 8px 20px -6px rgba(0,0,0,.45)`): every card, the notification menu.
- **Toast** (`0 10px 30px -10px rgba(0,0,0,.45)`): Toastify notifications.
- **Current-step ring** (`0 0 0 4px` primary at 18%): the current step in the order timeline.

### Named Rules
**The One Shadow Rule.** Cards carry one shadow at rest. Hover changes background or, for product cards only, a 2px lift; it never deepens the shadow stack.

## Shapes

Gently rounded rectangles for containers (12px cards, banners, setting choices), tighter 8px corners for things inside cards (nav links, icon tiles, thumbnails, attention rows, dropdowns, inputs in filter bars, toasts), and full pills for anything that is a value or a toggle: status, stock and delta pills, nav counts, the segmented control, filter pills, the search field and round icon buttons. Skeleton placeholders use 6px. Status pills lead with a 6px dot; timeline steps are 13px circles joined by a 2px hairline.

## Components

### Buttons
- **Shape:** Bootstrap default with 8px radius inside filters; icon buttons are 40px round.
- **Primary:** indigo fill, white text (dark ink on the light indigo in dark mode).
- **Outline primary:** secondary actions such as Retry and "View all orders".
- **Icon buttons** (`.sp-icon-btn`): transparent at rest; on hover or when their menu is open they gain the card fill and a hairline border.
- **Focus:** 2px primary outline at 2px offset (Bootstrap's focus ring on form controls and buttons).

### Segmented control and filter pills
- **Segmented** (`.sp-segmented`): a pill track on the card fill with a hairline; options are 700 weight muted text; the checked option fills indigo.
- **Filter pills** (`.sp-pills`): individual pill buttons with a hairline and muted text, counts inline; the active one fills indigo. The row scrolls horizontally on narrow screens.

### Cards
- **Corner:** 12px. **Background:** card. **Border:** 1px hairline. **Shadow:** card rest.
- **Header:** title left, a muted context note or text link right, 20px 24px 8px padding.

### KPI card (signature)
Label with a quiet indigo-tinted icon tile (same tint for all four), the value in Display, a delta pill with arrow plus "vs" previous value, and a 48px sparkline. The sparkline is indigo, or red when the metric moved the wrong way.

### Status pill (signature)
Tinted pill, 700 weight, leading dot in the stronger hue, label from `STATUS` in `utils/format.js` (Pending, Processing, Shipped, Delivered, Returned). Stock pills reuse the delivered, pending and returned tokens for in stock, low and out.

### Needs attention panel
Rows of a large count (red for urgent, amber for warnings, ink otherwise), a title and one-line reason, and a chevron; the whole row is a link with an 8px hover surface.

### Tables
`.sp-table`: transparent background, muted 0.78rem headers, hairline rules, last row unruled, order IDs in 800 ink. Clickable rows (`.sp-row-link`) get the recessed hover and an inset focus outline and open the order drawer.

### Order drawer
Bootstrap offcanvas up to 30rem wide on the card fill; muted section heads; a summary strip on the recessed surface; a vertical status timeline (done steps filled indigo, current step ringed, returned step red).

### Product card
4:3 media area on the recessed surface with a stock pill top-left, then category and SKU, name, rating (amber star text), reviews, sold count and price. Product photos are pending: until they ship, the media area and list thumbnails show a centred Bootstrap Icons box-seam glyph in muted grey, and a missing image never leaves a broken-image icon.

### Inputs and navigation
- **Search:** pill field, 40px high, card fill, hairline border, leading search icon and a `/` shortcut hint.
- **Filter controls:** Choices.js and Flatpickr restyled to 40px, 8px radius, hairline border.
- **Sidebar:** white (dark `#191A2B`) with a hairline right edge; 600-weight links with 8px radius; the active link fills indigo; counts sit in small pills (amber for the low-stock count).

### Banner
`.sp-banner.is-warn`: a full-width amber strip at 12px radius using the Pending tokens, bold lead phrase, and an outline button in the current colour.

### States
Shared by every data component through `utils/ui.js`:
- **Loading:** the page ships skeleton markup sized like the content; `aria-busy` is set; Retry restores the same skeleton so nothing jumps.
- **Empty:** centred muted icon, an 800-weight title, an optional one-line message and an optional outline action (for example "Reset filters"), `role="status"`.
- **Error:** red octagon icon, "Couldn't load this data", the message and a Retry button, `role="alert"`. When a shared load fails, the page shows one error banner in the greeting slot and the other sections show a quiet "Not loaded" line instead of repeating it.
- **Toasts:** dark indigo-black bar with 8px corners, bottom right, with a status-coloured icon.

### Charts
ApexCharts through `renderChart()`, which merges shared options (Nunito, muted axis text, dashed hairline grid, no toolbar, no data labels by default) and re-renders every chart when the theme flips. The main series is always indigo; the secondary series in a combined chart is sky; categorical charts use the series order indigo, sky, magenta, teal, slate, lavender. Donuts use a 3px card-coloured stroke between slices. Animation is 400ms and off under reduced motion.

## Do's and Don'ts

### Do:
- **Do** change colour through `_variables.scss` and `themes/dark/_variables-dark.scss`, and add components to `_shoppulse.scss`, so both themes compile from one rule.
- **Do** read chart colours from `themeColors()`; never hard-code a hex in a chart config.
- **Do** keep indigo for the main series and the one selected or primary element in a region.
- **Do** show order status only with `statusBadge()` and the five `$sp-status` pills.
- **Do** set every figure in tabular numerals and format money with `formatINR()`.
- **Do** give every new data region a skeleton, an empty state and an error state with Retry, using `withStates()`.
- **Do** put dark ink on any light-indigo fill in dark mode, and keep text at 4.5:1 in both themes.
- **Do** give icon-only buttons an `aria-label`, keep the 2px primary focus outline, and keep the drawer and menus keyboard operable.
- **Do** let wide tables scroll inside their card.

### Don't:
- **Don't** use amber, green or red as categorical chart colours or as decoration; they are reserved for status, stock and deltas.
- **Don't** colour KPI icon tiles per metric; colour belongs to the delta.
- **Don't** add Mazer's decorative stat-tile or filler widgets from its demo dashboard.
- **Don't** stack shadows or deepen them on hover.
- **Don't** introduce a second typeface or uppercase tracked labels.
- **Don't** let the page scroll horizontally at 360px.
- **Don't** present the synthetic data as real; the footer keeps "Demo data, not real customers" and the Mazer credit.
