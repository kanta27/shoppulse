// Overview page: every value is computed from data.json (or the mock API) for the chosen period.
import { getOverview, PERIODS } from "../services/api.js"
import { formatINR, formatINRShort, formatNumber, formatPct, formatDate, change, statusBadge, esc, greeting } from "../utils/format.js"
import { withStates, showEmpty, fill } from "../utils/ui.js"
import { renderChart, chartHeight } from "../utils/charts.js"

const PERIOD_KEY = "sp-period"
const $ = (sel) => document.querySelector(sel)

const KPI_META = {
  revenue: { label: "Revenue", icon: "currency-rupee", format: (v) => formatINR(v), hint: "Net of returns" },
  orders: { label: "Orders", icon: "bag-check-fill", format: formatNumber, hint: "All statuses" },
  aov: { label: "Avg. order value", icon: "receipt-cutoff", format: (v) => formatINR(v, { compact: false }), hint: "Revenue ÷ kept orders" },
  // a lower return rate is good, so its colours are reversed
  returnRate: { label: "Return rate", icon: "arrow-return-left", format: (v) => formatPct(v), hint: "Share of orders returned", lowerIsBetter: true },
}

function initialPeriod() {
  const fromUrl = new URLSearchParams(location.search).get("period")
  const stored = localStorage.getItem(PERIOD_KEY)
  return PERIODS[fromUrl] ? fromUrl : PERIODS[stored] ? stored : "30d"
}

let period = initialPeriod()
let current = null // the last overview payload

// ---------------------------------------------------------------- render functions
function renderGreeting(o) {
  const first = o.user.name.split(" ")[0]
  fill(
    $("#greeting"),
    `<h2 id="greeting-title">${greeting(new Date().getHours())}, ${esc(first)}</h2>
     <p class="sp-muted">${esc(o.periodLabel)} to ${formatDate(o.meta.generatedAt)}, compared with the ${o.periodLabel.toLowerCase().replace("last ", "previous ")}.</p>`
  )
  document.querySelectorAll("[data-period-label]").forEach((el) => (el.textContent = o.periodLabel))
  document.querySelectorAll("[data-as-of]").forEach((el) => (el.textContent = `As of ${formatDate(o.meta.generatedAt, "D MMM")}`))
}

function renderKpi(key, o) {
  {
    const meta = KPI_META[key]
    const el = document.querySelector(`[data-kpi="${key}"] .card-body`)
    const k = o.kpis[key]
    const delta = change(k.value, k.previous)
    const good = delta.direction === "flat" ? "is-flat" : (delta.direction === "up") !== !!meta.lowerIsBetter ? "is-good" : "is-bad"
    const arrow = delta.direction === "up" ? "arrow-up-short" : delta.direction === "down" ? "arrow-down-short" : "dash"
    const prevText = `${meta.format(k.previous)} previous period`

    fill(
      el,
      `<div class="sp-kpi__head">
         <span class="stats-icon"><i class="bi bi-${meta.icon}" aria-hidden="true"></i></span>
         <h2 class="sp-kpi__label">${meta.label}<span class="visually-hidden"> (${esc(meta.hint)})</span></h2>
       </div>
       <p class="sp-kpi__value">${meta.format(k.value)}</p>
       <div class="sp-kpi__foot">
         ${delta.ratio === null ? "" : `<span class="sp-delta ${good}"><i class="bi bi-${arrow}" aria-hidden="true"></i>${delta.text}</span>`}
         ${delta.ratio === null
           ? `<span class="sp-muted">No earlier data to compare</span>`
           : `<span class="sp-muted d-none d-sm-inline">vs ${meta.format(k.previous)}</span>
         <span class="visually-hidden">${delta.direction === "up" ? "up" : delta.direction === "down" ? "down" : "unchanged"}, ${prevText}</span>`}
       </div>
       <div class="sp-kpi__spark" aria-hidden="true"></div>`
    )

    const spark = el.querySelector(".sp-kpi__spark")
    renderChart(spark, (c) => ({
      chart: { type: "area", height: 52, sparkline: { enabled: true } },
      series: [{ name: meta.label, data: k.series.map((v) => (key === "returnRate" ? +(v * 100).toFixed(1) : Math.round(v))) }],
      colors: [good === "is-bad" ? c.danger : c.primary],
      stroke: { width: 2, curve: "smooth" },
      fill: { type: "gradient", gradient: { opacityFrom: 0.28, opacityTo: 0, stops: [0, 100] } },
      tooltip: { enabled: false },
    }))
  }
}

function bucketLabel(o, ts) {
  if (o.bucket === "month") return formatDate(ts, "MMM YY")
  return formatDate(ts, "D MMM")
}

function renderTrend(o) {
  const el = $("#trend-card")
  if (!o.trend.some((t) => t.orders > 0)) {
    return showEmpty(el, { icon: "graph-up", title: "No orders in this period", message: "Pick a longer period to see the trend." })
  }
  fill(el, `<div id="trend-chart" role="img" aria-label="Revenue and orders, ${esc(o.periodLabel)}"></div>`)
  const labels = o.trend.map((t) => bucketLabel(o, t.date))
  renderChart($("#trend-chart"), (c) => ({
    chart: { height: chartHeight(260, 320), type: "line", stacked: false },
    series: [
      { name: "Revenue", type: "area", data: o.trend.map((t) => Math.round(t.revenue)) },
      { name: "Orders", type: "column", data: o.trend.map((t) => t.orders) },
    ],
    labels,
    colors: [c.primary, c.info],
    stroke: { width: [2.5, 0], curve: "smooth" },
    fill: { type: ["gradient", "solid"], opacity: [1, 0.35], gradient: { opacityFrom: 0.3, opacityTo: 0.02, stops: [0, 95] } },
    plotOptions: { bar: { columnWidth: o.trend.length > 20 ? "55%" : "35%", borderRadius: 3 } },
    legend: { position: "top", horizontalAlign: "right" },
    xaxis: { labels: { rotate: 0, hideOverlappingLabels: true }, tickAmount: Math.min(o.trend.length, 8) },
    yaxis: [
      { min: 0, forceNiceScale: true, labels: { formatter: (v) => formatINRShort(v) } },
      { opposite: true, min: 0, forceNiceScale: true, labels: { formatter: (v) => formatNumber(v) } },
    ],
    tooltip: { shared: true, y: { formatter: (v, { seriesIndex }) => (seriesIndex === 0 ? formatINR(v, { compact: false }) : `${formatNumber(v)} orders`) } },
    responsive: [{ breakpoint: 576, options: { xaxis: { tickAmount: Math.min(o.trend.length - 1, 3), labels: { rotate: 0, hideOverlappingLabels: true, style: { fontSize: "11px" } } } } }],
  }))
}

function renderAttention(o) {
  const a = o.attention
  const rows = [
    { count: a.stuck, label: "Orders stuck 48h+", note: "Pending or processing for over two days", href: "orders.html?status=stuck", tone: a.stuck ? "is-urgent" : "" },
    { count: a.lowStock, label: "Below reorder level", note: a.outOfStock ? `${a.outOfStock} already out of stock` : "None out of stock", href: "products.html?stock=low", tone: a.outOfStock ? "is-urgent" : a.lowStock ? "is-warn" : "" },
    { count: a.pending, label: "Pending orders", note: `${formatNumber(a.processing)} more are being packed`, href: "orders.html?status=pending", tone: "" },
  ]
  fill(
    $("#attention-card"),
    rows
      .map(
        (r) => `<a class="sp-attention__row" href="${r.href}">
          <span class="sp-attention__count ${r.tone}">${formatNumber(r.count)}</span>
          <span class="flex-grow-1">
            <span class="d-block fw-bold sp-ink">${r.label}</span>
            <span class="small sp-muted">${esc(r.note)}</span>
          </span>
          <i class="bi bi-chevron-right sp-muted" aria-hidden="true"></i>
        </a>`
      )
      .join("") +
      `<p class="sp-attention__foot small sp-muted mb-0">
         <a href="orders.html?status=returned">${formatNumber(a.returnedInPeriod)} returns</a> in the ${esc(o.periodLabel.toLowerCase())}
       </p>`
  )
}

function renderCategories(o) {
  const el = $("#category-card")
  if (!o.categories.length) return showEmpty(el, { icon: "pie-chart", title: "No sales in this period" })
  const total = o.categories.reduce((s, c) => s + c.revenue, 0)
  fill(el, `<div id="category-chart" role="img" aria-label="Revenue share by category"></div>`)
  renderChart($("#category-chart"), (c) => ({
    chart: { type: "donut", height: 330 },
    series: o.categories.map((x) => x.revenue),
    labels: o.categories.map((x) => x.name),
    colors: c.series,
    stroke: { width: 3, colors: [c.card] },
    legend: { position: "bottom", fontSize: "13px", itemMargin: { horizontal: 6, vertical: 2 } },
    plotOptions: {
      pie: {
        donut: {
          size: "68%",
          labels: {
            show: true,
            value: { color: c.ink, fontWeight: 800, fontSize: "20px", formatter: (v) => formatINRShort(+v) },
            total: { show: true, label: "Total", color: c.muted, formatter: () => formatINRShort(total) },
          },
        },
      },
    },
    tooltip: { y: { formatter: (v) => `${formatINR(v, { compact: false })} (${formatPct(v / total)})` } },
  }))
}

function renderTopProducts(o) {
  const el = $("#top-products")
  if (!o.topProducts.length) return showEmpty(el, { icon: "box-seam", title: "No products sold in this period" })
  const max = o.topProducts[0].revenue
  fill(
    el,
    `<ol class="sp-list">${o.topProducts
      .map(
        (p, i) => `<li>
          <span class="sp-rank">${i + 1}</span>
          <span class="sp-thumb"><img src="${esc(p.image)}" alt="" width="44" height="44" loading="lazy" onerror="this.remove()"></span>
          <span class="flex-grow-1 min-w-0">
            <span class="d-block fw-bold sp-ink sp-clamp-2" title="${esc(p.name)}">${esc(p.name)}</span>
            <span class="small sp-muted">${formatNumber(p.units)} sold · ${esc(p.categoryName)}</span>
            <span class="sp-bar mt-1" aria-hidden="true"><span style="width:${Math.max(6, (p.revenue / max) * 100)}%"></span></span>
          </span>
          <span class="fw-bold sp-ink text-end text-nowrap">${formatINR(p.revenue, { compact: true })}</span>
        </li>`
      )
      .join("")}</ol>`
  )
}

function renderLowStock(o) {
  const el = $("#low-stock")
  if (!o.lowStock.length) return showEmpty(el, { icon: "check2-circle", title: "Stock looks healthy", message: "Every product is above its reorder level." })
  fill(
    el,
    `<ul class="sp-list">${o.lowStock
      .slice(0, 6)
      .map(
        (p) => `<li>
          <span class="flex-grow-1 min-w-0">
            <span class="d-block fw-bold sp-ink text-truncate">${esc(p.name)}</span>
            <span class="small sp-muted">Reorder at ${formatNumber(p.reorderLevel)}</span>
          </span>
          ${p.stock === 0 ? `<span class="sp-stock is-out">Out of stock</span>` : `<span class="sp-stock is-low">${formatNumber(p.stock)} left</span>`}
        </li>`
      )
      .join("")}</ul>
     ${o.lowStock.length > 6 ? `<p class="small sp-muted mt-2 mb-0">+${o.lowStock.length - 6} more on the restock list</p>` : ""}`
  )
}

function renderRecentOrders(o) {
  const el = $("#recent-orders")
  if (!o.recentOrders.length) return showEmpty(el, { icon: "receipt", title: "No orders yet" })
  fill(
    el,
    `<div class="table-responsive">
      <table class="table sp-table">
        <caption class="visually-hidden">The 8 most recent orders</caption>
        <thead><tr>
          <th scope="col">Order</th><th scope="col">Customer</th><th scope="col" class="d-none d-md-table-cell">City</th>
          <th scope="col" class="d-none d-lg-table-cell">Placed</th><th scope="col" class="text-end d-none d-md-table-cell">Total</th><th scope="col" class="d-none d-md-table-cell">Status</th>
        </tr></thead>
        <tbody>${o.recentOrders
          .map(
            (r) => `<tr>
              <td><a class="sp-order-id" href="orders.html?q=${encodeURIComponent(r.id)}">${esc(r.id)}</a><span class="sp-cell-meta d-md-none"><span class="fw-bold sp-ink">${formatINR(r.total, { compact: false })}</span>${statusBadge(r.status)}</span></td>
              <td>${esc(r.customerName)}<span class="d-block small sp-muted d-md-none">${esc(r.city)}</span></td>
              <td class="d-none d-md-table-cell">${esc(r.city)}</td>
              <td class="d-none d-lg-table-cell sp-muted">${formatDate(r.date, "D MMM, h:mm A")}</td>
              <td class="text-end fw-bold sp-ink d-none d-md-table-cell">${formatINR(r.total, { compact: false })}</td>
              <td class="d-none d-md-table-cell">${statusBadge(r.status)}</td>
            </tr>`
          )
          .join("")}</tbody>
      </table>
    </div>`
  )
}

// ---------------------------------------------------------------- wiring
async function load() {
  current = await getOverview(period)
  return current
}

/**
 * Each card gets its own skeleton -> content / empty / error cycle. If the shared load
 * fails, the greeting slot shows one page-level error and the cards stay quiet.
 */
function renderAll() {
  const sections = [
    ["#trend-card", renderTrend],
    ["#attention-card", renderAttention],
    ["#category-card", renderCategories],
    ["#top-products", renderTopProducts],
    ["#low-stock", renderLowStock],
    ["#recent-orders", renderRecentOrders],
  ]
  const shared = load()
  shared.catch((error) => { error.handledByPage = true })

  withStates($("#greeting"), async () => renderGreeting(await shared), { page: true, onRetry: renderAll })
  for (const [sel, render] of sections) {
    let first = true
    withStates($(sel), async () => {
      const data = first ? await shared : await load()
      first = false
      render(data)
    })
  }
  for (const key of Object.keys(KPI_META)) {
    let first = true
    withStates(document.querySelector(`[data-kpi="${key}"] .card-body`), async () => {
      const data = first ? await shared : await load()
      first = false
      renderKpi(key, data)
    })
  }
}

document.querySelectorAll('#period-picker input[name="period"]').forEach((input) => {
  input.checked = input.value === period
  input.addEventListener("change", () => {
    period = input.value
    localStorage.setItem(PERIOD_KEY, period)
    const url = new URL(location.href)
    url.searchParams.set("period", period)
    history.replaceState(null, "", url)
    renderAll()
  })
})

renderAll()
