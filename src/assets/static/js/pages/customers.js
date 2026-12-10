// Customers page: sortable customer table, top cities bar chart and new-vs-returning donut.
import { getCustomers } from "../services/api.js"
import { formatINR, formatINRShort, formatNumber, formatPct, formatDate, esc } from "../utils/format.js"
import { withStates, showEmpty, fill } from "../utils/ui.js"
import { renderChart, chartHeight } from "../utils/charts.js"

const $ = (sel) => document.querySelector(sel)
let shared = null
const load = () => (shared ??= getCustomers().catch((e) => { shared = null; throw e }))

function renderCities(d) {
  const el = $("#city-card")
  const top = d.cities.slice(0, 8)
  if (!top.length) return showEmpty(el, { icon: "geo-alt", title: "No city data yet" })
  fill(el, `<div id="city-chart" role="img" aria-label="Revenue for the top ${top.length} cities"></div>`)
  renderChart($("#city-chart"), (c) => ({
    chart: { type: "bar", height: chartHeight(300, 320) },
    series: [{ name: "Revenue", data: top.map((x) => Math.round(x.revenue)) }],
    colors: [c.primary],
    plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: "62%", dataLabels: { position: "top" } } },
    dataLabels: { enabled: true, offsetX: 28, style: { colors: [c.ink], fontWeight: 700 }, formatter: (v) => formatINRShort(v) },
    xaxis: { categories: top.map((x) => x.city), labels: { formatter: (v) => formatINRShort(v) } },
    yaxis: { labels: { style: { colors: c.ink, fontWeight: 700 } } },
    grid: { xaxis: { lines: { show: true } }, yaxis: { lines: { show: false } } },
    tooltip: { y: { formatter: (v) => formatINR(v, { compact: false }) } },
  }))
}

function renderSegments(d) {
  const el = $("#segment-card")
  const total = d.segments.new + d.segments.returning
  if (!total) return showEmpty(el, { icon: "people", title: "No customers yet" })
  fill(el, `<div id="segment-chart" role="img" aria-label="${d.segments.returning} returning and ${d.segments.new} new customers"></div>
    <p class="small sp-muted text-center mb-0">Returning customers have ordered more than once; new customers have one order so far.</p>`)
  renderChart($("#segment-chart"), (c) => ({
    chart: { type: "donut", height: 290 },
    series: [d.segments.returning, d.segments.new],
    labels: ["Returning", "New"],
    colors: [c.series[0], c.series[3]],
    stroke: { width: 3, colors: [c.card] },
    legend: { position: "bottom" },
    plotOptions: {
      pie: {
        donut: {
          size: "68%",
          labels: {
            show: true,
            value: { color: c.ink, fontWeight: 800, fontSize: "22px" },
            total: { show: true, label: "Returning", color: c.muted, formatter: () => formatPct(d.segments.returning / total, 0) },
          },
        },
      },
    },
  }))
}

function renderTable(d) {
  const el = $("#customer-table")
  $("#customer-count").textContent = `${formatNumber(d.customers.length)} customers`
  if (!d.customers.length) return showEmpty(el, { icon: "people", title: "No customers yet", message: "Customers appear here after their first order." })
  const rows = [...d.customers].sort((a, b) => b.lifetimeValue - a.lifetimeValue)
  fill(
    el,
    `<table class="table sp-table" id="customers-dt">
      <caption class="visually-hidden">Customers, sortable by any column</caption>
      <thead><tr>
        <th scope="col">Customer</th><th scope="col" class="d-none d-md-table-cell">City</th><th scope="col" class="d-none d-md-table-cell">Segment</th>
        <th scope="col" class="text-end">Orders</th><th scope="col" class="text-end">Lifetime value</th>
        <th scope="col" class="d-none d-lg-table-cell">First order</th><th scope="col" class="d-none d-lg-table-cell">Last order</th>
      </tr></thead>
      <tbody>${rows
        .map(
          (c) => `<tr>
            <td data-content="${esc(c.name)}"><span class="fw-bold sp-ink">${esc(c.name)}</span><span class="d-block small sp-muted">${esc(c.id)}<span class="d-md-none"> · ${esc(c.city)}</span></span></td>
            <td class="d-none d-md-table-cell">${esc(c.city)}</td>
            <td class="d-none d-md-table-cell" data-content="${c.segment}"><span class="sp-segment ${c.segment === "returning" ? "is-returning" : "is-new"}">${c.segment === "returning" ? "Returning" : "New"}</span></td>
            <td class="text-end" data-content="${c.orders}">${formatNumber(c.orders)}</td>
            <td class="text-end fw-bold sp-ink" data-content="${c.lifetimeValue}">${formatINR(c.lifetimeValue, { compact: false })}</td>
            <td class="d-none d-lg-table-cell" data-content="${Date.parse(c.firstOrder)}">${formatDate(c.firstOrder)}</td>
            <td class="d-none d-lg-table-cell" data-content="${Date.parse(c.lastOrder)}">${formatDate(c.lastOrder)}</td>
          </tr>`
        )
        .join("")}</tbody>
    </table>`
  )
  const table = new window.simpleDatatables.DataTable("#customers-dt", {
    perPage: 10,
    pagerDelta: window.matchMedia("(max-width: 575.98px)").matches ? 1 : 2,
    perPageSelect: [10, 25, 50],
    labels: { placeholder: "Search customers or cities", info: "Showing {start}–{end} of {rows} customers", noRows: "No customers match" },
  })
  const adapt = () => {
    const selector = table.wrapper.querySelector(".dataTable-selector")
    if (selector && !selector.classList.contains("form-select")) {
      selector.parentNode.parentNode.insertBefore(selector, selector.parentNode)
      selector.classList.add("form-select")
      selector.setAttribute("aria-label", "Rows per page")
    }
    const input = table.wrapper.querySelector(".dataTable-input")
    if (input) {
      input.classList.add("form-control")
      input.setAttribute("aria-label", "Search customers")
    }
    table.wrapper.querySelectorAll("ul.dataTable-pagination-list").forEach((ul) => ul.classList.add("pagination", "pagination-primary"))
    table.wrapper.querySelectorAll("ul.dataTable-pagination-list li").forEach((li) => li.classList.add("page-item"))
    table.wrapper.querySelectorAll("ul.dataTable-pagination-list li a").forEach((a) => a.classList.add("page-link"))
  }
  ;["datatable.init", "datatable.page", "datatable.sort", "datatable.update", "datatable.search"].forEach((ev) => table.on(ev, adapt))
}

withStates($("#city-card"), async () => renderCities(await load()))
withStates($("#segment-card"), async () => renderSegments(await load()))
withStates($("#customer-table"), async () => renderTable(await load()))
