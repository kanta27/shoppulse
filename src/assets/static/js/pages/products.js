// Products page: card grid / list with search, category pills, stock filter and sort.
import { getProducts } from "../services/api.js"
import { formatINR, formatNumber, stockBadge, esc } from "../utils/format.js"
import { withStates, showEmpty, fill } from "../utils/ui.js"

const VIEW_KEY = "sp-product-view"
const $ = (sel) => document.querySelector(sel)
const params = new URLSearchParams(location.search)

const state = {
  q: params.get("q") || "",
  category: params.get("category") || "all",
  stock: ["low", "ok"].includes(params.get("stock")) ? params.get("stock") : "all",
  sort: "sold",
  view: localStorage.getItem(VIEW_KEY) === "list" ? "list" : "grid",
}
let data = null

const SORTS = {
  sold: (a, b) => b.sold - a.sold,
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating,
  stock: (a, b) => a.stock / a.reorderLevel - b.stock / b.reorderLevel,
}

function visible() {
  const q = state.q.trim().toLowerCase()
  return data.products
    .filter((p) => state.category === "all" || p.category === state.category)
    .filter((p) => state.stock === "all" || (state.stock === "low" ? p.stockState !== "ok" : p.stockState === "ok"))
    .filter((p) => !q || p.name.toLowerCase().includes(q) || p.categoryName.toLowerCase().includes(q))
    .sort(SORTS[state.sort])
}

function renderAlert() {
  const low = data.products.filter((p) => p.stockState !== "ok")
  const out = low.filter((p) => p.stockState === "out").length
  if (!low.length) return fill($("#stock-alert"), "")
  fill(
    $("#stock-alert"),
    `<div class="alert alert-light-warning d-flex flex-wrap align-items-center gap-2 border-0" role="status">
       <i class="bi bi-exclamation-triangle-fill fs-5" aria-hidden="true"></i>
       <span class="flex-grow-1"><strong>${low.length} products are below their reorder level</strong>${out ? `, ${out} out of stock` : ""}. Restock before the weekend rush.</span>
       ${state.stock === "low" ? "" : `<button type="button" class="btn btn-sm btn-warning fw-bold" data-show-low>Show them</button>`}
     </div>`
  )
  $("#stock-alert [data-show-low]")?.addEventListener("click", () => {
    state.stock = "low"
    $("#stock-filter").value = "low"
    render()
  })
}

function renderPills() {
  const counts = Object.fromEntries(data.categories.map((c) => [c.id, data.products.filter((p) => p.category === c.id).length]))
  const pills = [{ id: "all", name: "All", count: data.products.length }, ...data.categories.map((c) => ({ ...c, count: counts[c.id] }))]
  fill(
    $("#category-pills"),
    pills
      .map((c) => `<button type="button" class="btn" data-category="${esc(c.id)}" aria-pressed="${state.category === c.id}">${esc(c.name)} <span class="opacity-75">${c.count}</span></button>`)
      .join("")
  )
}

function card(p) {
  return `<div class="col">
    <article class="card sp-product">
      <div class="sp-product__media">
        <img class="sp-product__img" src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" width="400" height="300" onerror="this.classList.add('is-missing')">
        ${stockBadge(p)}
      </div>
      <div class="card-body">
        <p class="small sp-muted mb-1">${esc(p.categoryName)} · ${esc(p.id)}</p>
        <h3>${esc(p.name)}</h3>
        <div class="d-flex flex-wrap align-items-center gap-2 small mt-1 mb-2">
          <span class="sp-rating"><i class="bi bi-star-fill" aria-hidden="true"></i> ${p.rating.toFixed(1)}</span>
          <span class="sp-muted">(${formatNumber(p.reviews)} reviews)</span>
          <span class="sp-muted">· ${formatNumber(p.sold)} sold</span>
        </div>
        <div class="d-flex align-items-center justify-content-between gap-2">
          <span class="sp-product__price">${formatINR(p.price, { compact: false })}</span>
          <span class="d-none sp-list-only">${stockBadge(p)}</span>
        </div>
      </div>
    </article>
  </div>`
}

function render() {
  const list = visible()
  const url = new URL(location.href)
  for (const [k, v] of Object.entries({ q: state.q, category: state.category, stock: state.stock })) {
    v && v !== "all" ? url.searchParams.set(k, v) : url.searchParams.delete(k)
  }
  history.replaceState(null, "", url)

  document.querySelectorAll("[data-category]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.category === state.category)))
  document.querySelectorAll("[data-view]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === state.view)))
  $("#product-count").textContent = `Showing ${list.length} of ${data.products.length} products`
  renderAlert()

  const el = $("#product-grid")
  if (!data.products.length) {
    return showEmpty(el, {
      icon: "box-seam",
      title: "No products yet",
      message: "Products from your catalogue will be listed here.",
    })
  }
  if (!list.length) {
    return showEmpty(el, {
      icon: "search",
      title: "No products match",
      message: "Clear the search or pick another category.",
      actionLabel: "Clear filters",
      onAction: () => {
        Object.assign(state, { q: "", category: "all", stock: "all" })
        $("#product-search").value = ""
        $("#stock-filter").value = "all"
        render()
      },
    })
  }
  const cols = state.view === "list" ? "row-cols-1 row-cols-xl-2" : "row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xxl-4"
  fill(el, `<div class="row ${cols} g-3 ${state.view === "list" ? "sp-products--list" : ""}">${list.map(card).join("")}</div>`)
}

function initControls() {
  const search = $("#product-search")
  search.value = state.q
  let timer
  search.addEventListener("input", () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      state.q = search.value
      render()
    }, 150)
  })
  $("#stock-filter").value = state.stock
  $("#stock-filter").addEventListener("change", (e) => {
    state.stock = e.target.value
    render()
  })
  $("#product-sort").addEventListener("change", (e) => {
    state.sort = e.target.value
    render()
  })
  $("#category-pills").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-category]")
    if (!btn) return
    state.category = btn.dataset.category
    render()
  })
  document.querySelectorAll("[data-view]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.view = btn.dataset.view
      localStorage.setItem(VIEW_KEY, state.view)
      render()
    })
  )
  $("#product-filters").addEventListener("submit", (e) => e.preventDefault())
}

let ready = false
withStates($("#product-grid"), async () => {
  data = await getProducts()
  if (!ready) {
    initControls()
    ready = true
  }
  renderPills()
  render()
})
