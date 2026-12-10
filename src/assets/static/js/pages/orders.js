// Orders page: filters (search, status, date range) run in JS on the order array,
// then the simple-datatables table is rebuilt from the filtered rows.
import { getOrders, updateOrderStatus } from "../services/api.js"
import { formatINR, formatNumber, formatDate, formatDateTime, statusBadge, esc, STATUS } from "../utils/format.js"
import { withStates, showEmpty, fill, toast } from "../utils/ui.js"

const $ = (sel) => document.querySelector(sel)
const params = new URLSearchParams(location.search)

const state = {
  q: params.get("q") || "",
  // "stuck" is a view, not a status: open orders placed more than 48h before the data date
  status: STATUS[params.get("status")] || params.get("status") === "stuck" ? params.get("status") : "all",
  from: null,
  to: null,
}
let all = null // { orders, end, customers, products }
let filtered = []
let table = null
let lastRow = null

// ---------------------------------------------------------------- filtering
function applyFilters() {
  const q = state.q.trim().toLowerCase()
  filtered = all.orders.filter((o) => {
    const t = Date.parse(o.date)
    if (state.status === "stuck") {
      if (!(o.status === "pending" || o.status === "processing") || all.end - t <= 2 * 86_400_000) return false
    } else if (state.status !== "all" && o.status !== state.status) return false
    if (state.from && t < state.from) return false
    if (state.to && t > state.to) return false
    if (q && ![o.id, o.customerName, o.city, o.payment].some((v) => v.toLowerCase().includes(q))) return false
    return true
  })
}

function syncUrl() {
  const url = new URL(location.href)
  state.q ? url.searchParams.set("q", state.q) : url.searchParams.delete("q")
  state.status !== "all" ? url.searchParams.set("status", state.status) : url.searchParams.delete("status")
  history.replaceState(null, "", url)
}

// ---------------------------------------------------------------- rendering
function renderSummary() {
  const value = filtered.filter((o) => o.status !== "returned").reduce((s, o) => s + o.total, 0)
  const open = filtered.filter((o) => o.status === "pending" || o.status === "processing").length
  fill(
    $("#order-summary"),
    `<span><strong>${formatNumber(filtered.length)}</strong> of ${formatNumber(all.orders.length)} orders</span>
     <span><strong>${formatINR(value, { compact: false })}</strong> value (excl. returns)</span>
     <span><strong>${formatNumber(open)}</strong> open</span>`
  )
  $("#export-csv").disabled = filtered.length === 0
}

function rowHtml(o) {
  const t = Date.parse(o.date)
  return `<tr class="sp-row-link" data-order-id="${esc(o.id)}" tabindex="0" aria-label="Open order ${esc(o.id)}">
    <td data-content="${esc(o.id)}"><span class="sp-order-id">${esc(o.id)}</span><span class="sp-cell-meta d-md-none"><span class="fw-bold sp-ink">${formatINR(o.total, { compact: false })}</span>${statusBadge(o.status)}</span></td>
    <td data-content="${t}" class="text-nowrap d-none d-md-table-cell">${formatDate(o.date, "D MMM YYYY")}<span class="d-block small sp-muted">${formatDate(o.date, "h:mm A")}</span></td>
    <td>${esc(o.customerName)}<span class="d-block small sp-muted d-md-none">${esc(o.city)}</span></td>
    <td class="d-none d-md-table-cell">${esc(o.city)}</td>
    <td class="d-none d-lg-table-cell" data-content="${o.itemCount}">${o.itemCount}</td>
    <td class="text-end fw-bold sp-ink text-nowrap d-none d-md-table-cell" data-content="${o.total}">${formatINR(o.total, { compact: false })}</td>
    <td class="d-none d-lg-table-cell">${esc(o.payment)}</td>
    <td class="d-none d-md-table-cell" data-content="${esc(o.status)}">${statusBadge(o.status)}</td>
  </tr>`
}

// Mazer's simple-datatables page uses these Bootstrap classes; same treatment here
function adaptDatatable() {
  const wrapper = table.wrapper
  const selector = wrapper.querySelector(".dataTable-selector")
  if (selector && !selector.classList.contains("form-select")) {
    // Mazer's fix: move the selector out of its label so Bootstrap styles apply
    selector.parentNode.parentNode.insertBefore(selector, selector.parentNode)
    selector.classList.add("form-select")
    selector.setAttribute("aria-label", "Rows per page")
  }
  wrapper.querySelectorAll("ul.dataTable-pagination-list").forEach((ul) => ul.classList.add("pagination", "pagination-primary"))
  wrapper.querySelectorAll("ul.dataTable-pagination-list li").forEach((li) => li.classList.add("page-item"))
  wrapper.querySelectorAll("ul.dataTable-pagination-list li a").forEach((a) => a.classList.add("page-link"))
}

function renderTable() {
  const el = $("#orders-table")
  if (table) {
    table.destroy()
    table = null
  }
  if (!all.orders.length) {
    return showEmpty(el, {
      icon: "receipt",
      title: "No orders yet",
      message: "Orders appear here as soon as customers check out.",
    })
  }
  if (!filtered.length) {
    return showEmpty(el, {
      icon: "funnel",
      title: "No orders match these filters",
      message: "Try a wider date range or another status.",
      actionLabel: "Reset filters",
      onAction: resetFilters,
    })
  }
  fill(
    el,
    `<table class="table sp-table table-hover" id="orders-dt">
        <caption class="visually-hidden">Orders. Select a row to see its details.</caption>
        <thead><tr>
          <th scope="col">Order ID</th><th scope="col" class="d-none d-md-table-cell">Date</th><th scope="col">Customer</th>
          <th scope="col" class="d-none d-md-table-cell">City</th><th scope="col" class="d-none d-lg-table-cell">Items</th>
          <th scope="col" class="text-end d-none d-md-table-cell">Total</th><th scope="col" class="d-none d-lg-table-cell">Payment</th><th scope="col" class="d-none d-md-table-cell">Status</th>
        </tr></thead>
        <tbody>${filtered.map(rowHtml).join("")}</tbody>
      </table>`
  )
  table = new window.simpleDatatables.DataTable("#orders-dt", {
    searchable: false,
    perPage: 15,
    pagerDelta: window.matchMedia("(max-width: 575.98px)").matches ? 1 : 2,
    perPageSelect: [15, 30, 50, 100],
    labels: { info: "Showing {start}–{end} of {rows} orders", noRows: "No orders" },
    columns: [{ select: 1, sort: "desc" }],
  })
  table.on("datatable.init", adaptDatatable)
  table.on("datatable.page", adaptDatatable)
  table.on("datatable.sort", adaptDatatable)
  table.on("datatable.update", adaptDatatable)
}

function refresh() {
  applyFilters()
  syncUrl()
  renderSummary()
  renderTable()
}

// ---------------------------------------------------------------- order drawer
const TIMELINE = ["pending", "processing", "shipped", "delivered"]
const HOUR = 3_600_000

function timelineHtml(o) {
  const placed = Date.parse(o.date)
  const offsets = { pending: 0, processing: 3 * HOUR, shipped: 26 * HOUR, delivered: 98 * HOUR }
  const reached = o.status === "returned" ? 3 : TIMELINE.indexOf(o.status)
  const steps = TIMELINE.map((s, i) => {
    const cls = i < reached ? "is-done" : i === reached ? (o.status === "delivered" ? "is-done" : "is-current") : ""
    const label = { pending: "Order placed", processing: "Packed", shipped: "Shipped", delivered: "Delivered" }[s]
    const when = i <= reached ? formatDateTime(placed + offsets[s]) : "Waiting"
    return `<li class="${cls}"><span class="sp-timeline__dot" aria-hidden="true"></span><span class="fw-bold d-block">${label}</span><span class="small sp-muted">${when}</span></li>`
  })
  if (o.status === "returned") {
    steps.push(`<li class="is-returned"><span class="sp-timeline__dot" aria-hidden="true"></span><span class="fw-bold d-block">Returned</span><span class="small sp-muted">${formatDateTime(placed + 170 * HOUR)}</span></li>`)
  }
  return `<ol class="sp-timeline">${steps.join("")}</ol>`
}

function nextAction(status) {
  if (status === "pending" || status === "processing") return { to: "shipped", label: "Mark as shipped", icon: "truck" }
  if (status === "shipped") return { to: "delivered", label: "Mark as delivered", icon: "check2-circle" }
  return null
}

function renderDrawer(o) {
  const c = all.customers[o.customerId]
  const action = nextAction(o.status)
  $("#order-drawer-title").textContent = o.id
  $("#order-drawer-sub").innerHTML = `${formatDateTime(o.date)} · ${statusBadge(o.status)}`
  $("#order-drawer-body").innerHTML = `
    <section aria-labelledby="dr-items">
      <h3 id="dr-items">Items</h3>
      <ul class="sp-list">${o.items
        .map((it) => {
          const p = all.products[it.productId]
          return `<li>
            <span class="sp-thumb"><img src="${esc(p?.image)}" alt="" width="44" height="44" onerror="this.remove()"></span>
            <span class="flex-grow-1 min-w-0"><span class="d-block fw-bold sp-ink text-truncate">${esc(p?.name ?? it.productId)}</span>
              <span class="small sp-muted">${it.qty} × ${formatINR(it.price, { compact: false })}</span></span>
            <span class="fw-bold sp-ink">${formatINR(it.qty * it.price, { compact: false })}</span>
          </li>`
        })
        .join("")}</ul>
      <dl class="row small mb-0 mt-2">
        <dt class="col-6 fw-normal sp-muted">Shipping</dt><dd class="col-6 text-end mb-1">${o.shipping ? formatINR(o.shipping, { compact: false }) : "Free"}</dd>
        <dt class="col-6 sp-ink">Total · ${esc(o.payment)}</dt><dd class="col-6 text-end fw-bold sp-ink mb-0">${formatINR(o.total, { compact: false })}</dd>
      </dl>
    </section>
    <section aria-labelledby="dr-customer">
      <h3 id="dr-customer">Customer</h3>
      <div class="sp-summary-strip flex-column gap-1">
        <span class="fw-bold sp-ink">${esc(c?.name ?? "Guest")}</span>
        <span class="small">${esc(c?.email ?? "")} · ${esc(o.city)}</span>
        <span class="small">${formatNumber(c?.orders ?? 0)} orders · ${formatINR(c?.lifetimeValue ?? 0, { compact: false })} lifetime · ${c?.segment === "returning" ? "Returning" : "New"} customer</span>
      </div>
    </section>
    <section aria-labelledby="dr-status">
      <h3 id="dr-status">Status</h3>
      ${timelineHtml(o)}
    </section>
  `
  const footer = $("#order-drawer-actions")
  footer.hidden = !action
  footer.innerHTML = action
    ? `<button type="button" class="btn btn-primary fw-bold w-100" data-advance="${action.to}"><i class="bi bi-${action.icon} me-1" aria-hidden="true"></i>${action.label}</button>`
    : ""
  const button = $("#order-drawer-actions [data-advance]")
  if (button) {
    button.addEventListener("click", async () => {
      button.disabled = true
      button.innerHTML = `<span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>Saving…`
      try {
        await updateOrderStatus(o.id, button.dataset.advance)
        o.status = button.dataset.advance
        toast(`${o.id} marked as ${STATUS[o.status].label.toLowerCase()}`, "success")
        renderDrawer(o)
        // keep focus inside the drawer so Escape and Tab keep working after the re-render
        ;($("#order-drawer-actions [data-advance]") || $("#order-drawer .btn-close")).focus()
        const page = table?.currentPage
        refresh()
        if (page && table && page > 1) table.page(Math.min(page, table.totalPages))
      } catch (error) {
        toast(`Couldn't update ${o.id}: ${error.message}`, "error")
        button.disabled = false
        button.textContent = action.label
      }
    })
  }
}

function openDrawer(row) {
  const o = all.orders.find((x) => x.id === row.dataset.orderId)
  if (!o) return
  lastRow = row
  renderDrawer(o)
  window.bootstrap.Offcanvas.getOrCreateInstance("#order-drawer").show()
}

// ---------------------------------------------------------------- CSV export
function exportCsv() {
  const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`
  const header = ["Order ID", "Date", "Customer", "City", "Items", "Total (INR)", "Payment", "Status"]
  const lines = filtered.map((o) => [o.id, o.date, o.customerName, o.city, o.itemCount, o.total, o.payment, o.status].map(cell).join(","))
  const blob = new Blob(["﻿" + [header.map(cell).join(","), ...lines].join("\r\n")], { type: "text/csv;charset=utf-8" })
  const link = Object.assign(document.createElement("a"), {
    href: URL.createObjectURL(blob),
    download: `shoppulse-orders-${formatDate(Date.now(), "YYYY-MM-DD")}.csv`,
  })
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  toast(`Exported ${formatNumber(filtered.length)} orders to CSV`, "success")
}

// ---------------------------------------------------------------- controls
let choices = null
let picker = null

function resetFilters() {
  state.q = ""
  state.status = "all"
  state.from = state.to = null
  $("#order-search").value = ""
  choices ? choices.setChoiceByValue("all") : ($("#status-filter").value = "all")
  picker?.clear()
  refresh()
}

function initControls() {
  const search = $("#order-search")
  search.value = state.q
  let timer
  search.addEventListener("input", () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      state.q = search.value
      refresh()
    }, 200)
  })

  const select = $("#status-filter")
  select.value = state.status
  if (window.Choices) {
    choices = new window.Choices(select, { searchEnabled: false, shouldSort: false, itemSelectText: "", allowHTML: false })
  }
  select.addEventListener("change", () => {
    state.status = select.value
    refresh()
  })

  if (window.flatpickr) {
    picker = window.flatpickr("#date-filter", {
      mode: "range",
      dateFormat: "Y-m-d",
      altInput: true,
      altFormat: "j M Y",
      maxDate: formatDate(all.end, "YYYY-MM-DD"),
      // flatpickr shows a separate "alt" input; move the label to the field people actually use
      onReady: (_dates, _str, fp) => {
        fp.altInput.id = "date-filter-display"
        document.querySelector('label[for="date-filter"]').htmlFor = "date-filter-display"
      },
      onChange: (dates) => {
        if (dates.length === 1) return
        state.from = dates[0] ? dates[0].getTime() : null
        state.to = dates[1] ? dates[1].getTime() + 86_399_999 : null
        refresh()
      },
    })
  }

  $("#order-filters").addEventListener("reset", (e) => {
    e.preventDefault()
    resetFilters()
  })
  $("#order-filters").addEventListener("submit", (e) => e.preventDefault())
  $("#export-csv").addEventListener("click", exportCsv)

  const tableEl = $("#orders-table")
  tableEl.addEventListener("click", (e) => {
    const row = e.target.closest("tr[data-order-id]")
    if (row) openDrawer(row)
  })
  tableEl.addEventListener("keydown", (e) => {
    const row = e.target.closest("tr[data-order-id]")
    if (row && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault()
      openDrawer(row)
    }
  })
  $("#order-drawer").addEventListener("hidden.bs.offcanvas", () => {
    // Return focus to the order's row. A status change re-renders the table, so look the row
    // up again by id; if the order left the current filter, fall back to the table itself.
    if (!lastRow) return
    const id = lastRow.dataset.orderId
    const row = document.body.contains(lastRow)
      ? lastRow
      : document.querySelector(`#orders-dt tr[data-order-id="${CSS.escape(id)}"]`)
    const target = row || document.querySelector("#orders-dt tbody tr.sp-row-link") || $("#orders-table")
    if (target === $("#orders-table")) target.setAttribute("tabindex", "-1")
    target.focus()
  })
}

// ---------------------------------------------------------------- start
let controlsReady = false
withStates($("#orders-table"), async () => {
  all = await getOrders()
  if (!controlsReady) {
    initControls()
    controlsReady = true
  }
  refresh()
  // deep link from the Overview / notifications: ?q=ORD-… opens that order straight away
  if (state.q && filtered.length === 1) {
    const row = document.querySelector(`tr[data-order-id="${CSS.escape(filtered[0].id)}"]`)
    if (row) openDrawer(row)
  }
}).then(() => {
  if (!all) fill($("#order-summary"), `<span class="sp-muted">Summary unavailable</span>`)
})
