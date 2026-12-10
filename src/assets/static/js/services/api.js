// The only module that knows where data comes from.
// Pages call the get* functions below and never see whether the source was data.json or json-server.
import { CONFIG } from "../config.js"

const DAY = 86_400_000
const ENDPOINTS = ["meta", "user", "kpis", "revenueByMonth", "categories", "products", "customers", "orders", "notifications"]
const OVERRIDES_KEY = "sp-order-overrides"
const PROFILE_KEY = "sp-profile"

let cache = null // the full dataset, fetched once per page load
let pending = null // de-duplicates concurrent first calls

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function fetchJson(url, options) {
  const res = await fetch(url, options)
  if (!res.ok) throw new Error(`${res.status} ${res.statusText || "error"} while loading ${url}`)
  return res.json()
}

/** Status changes made while using the static JSON source survive page navigation. */
function readOverrides() {
  try { return JSON.parse(localStorage.getItem(OVERRIDES_KEY)) || {} } catch { return {} }
}
function readProfile() {
  try { return JSON.parse(localStorage.getItem(PROFILE_KEY)) || null } catch { return null }
}
function applyOverrides(data) {
  if (CONFIG.source !== "json") return data
  const profile = readProfile()
  if (profile) data.user = { ...data.user, ...profile }
  const overrides = readOverrides()
  for (const order of data.orders) {
    if (overrides[order.id]) order.status = overrides[order.id]
  }
  return data
}

async function load() {
  if (CONFIG.latency) await sleep(CONFIG.latency)
  if (CONFIG.simulate === "error") throw new Error("Simulated network error (remove ?simulate=error from the URL)")

  let data
  if (CONFIG.source === "api") {
    const base = CONFIG.baseUrl.replace(/\/$/, "")
    const parts = await Promise.all(
      ENDPOINTS.map((key) => fetchJson(`${base}/${key}${key === "orders" ? "?_sort=date&_order=desc" : ""}`))
    )
    data = Object.fromEntries(ENDPOINTS.map((key, i) => [key, parts[i]]))
  } else {
    data = await fetchJson(CONFIG.dataUrl)
  }

  if (CONFIG.simulate === "empty") {
    data = { ...data, orders: [], products: [], customers: [], categories: [], revenueByMonth: [], notifications: [] }
  }
  return applyOverrides(data)
}

/**
 * The whole dataset, cached in memory after the first call.
 * @param {{force?: boolean}} [opts] force a reload (used by Retry buttons)
 */
export async function getData({ force = false } = {}) {
  if (force) { cache = null; pending = null }
  if (cache) return cache
  if (!pending) {
    pending = load()
      .then((data) => (cache = data))
      .finally(() => { pending = null })
  }
  return pending
}

// ---------------------------------------------------------------- helpers shared by the views
export const PERIODS = {
  "7d": { days: 7, label: "Last 7 days", bucket: "day" },
  "30d": { days: 30, label: "Last 30 days", bucket: "day" },
  "90d": { days: 90, label: "Last 90 days", bucket: "week" },
  "12m": { days: 365, label: "Last 12 months", bucket: "month" },
}

/** The "now" of the dataset: end of the day the data was generated (IST). */
export function dataEnd(data) {
  return Date.parse(`${data.meta.generatedAt}T23:59:59+05:30`)
}

const indexBy = (list, key = "id") => Object.fromEntries(list.map((x) => [x[key], x]))
const isOpen = (o) => o.status === "pending" || o.status === "processing"

function summarise(orders) {
  const kept = orders.filter((o) => o.status !== "returned")
  const revenue = kept.reduce((s, o) => s + o.total, 0)
  return {
    revenue,
    orders: orders.length,
    aov: kept.length ? revenue / kept.length : 0,
    returnRate: orders.length ? orders.filter((o) => o.status === "returned").length / orders.length : 0,
  }
}

function buckets(period, end) {
  const { days, bucket } = PERIODS[period]
  const out = []
  if (bucket === "month") {
    const d = new Date(end + 5.5 * 3_600_000)
    for (let i = 11; i >= 0; i--) {
      const y = d.getUTCFullYear()
      const m = d.getUTCMonth() - i
      const from = Date.UTC(y, m, 1) - 5.5 * 3_600_000
      const to = Date.UTC(y, m + 1, 1) - 5.5 * 3_600_000
      out.push({ from, to, date: from })
    }
    return out
  }
  const size = bucket === "week" ? 7 : 1
  const count = Math.ceil(days / size)
  for (let i = count - 1; i >= 0; i--) {
    const to = end + 1 - i * size * DAY
    // buckets run from 23:59:59.001 the day before; label them with the day they cover
    out.push({ from: to - size * DAY, to, date: to - size * DAY + 1000 })
  }
  return out
}

/** Everything the Overview page needs, recomputed on the client for the chosen period. */
export async function getOverview(period = "30d") {
  const data = await getData()
  if (!PERIODS[period]) period = "30d"
  const end = dataEnd(data)
  const span = PERIODS[period].days * DAY
  const time = (o) => Date.parse(o.date)

  const current = data.orders.filter((o) => time(o) > end - span && time(o) <= end)
  const previous = data.orders.filter((o) => time(o) > end - 2 * span && time(o) <= end - span)
  const now = summarise(current)
  const before = summarise(previous)

  const trend = buckets(period, end).map((b) => {
    const s = summarise(data.orders.filter((o) => time(o) >= b.from && time(o) < b.to))
    return { date: b.date, ...s }
  })

  const kpis = Object.fromEntries(
    ["revenue", "orders", "aov", "returnRate"].map((k) => [
      k,
      { value: now[k], previous: before[k], series: trend.map((t) => t[k]) },
    ])
  )

  const products = indexBy(data.products)
  const categories = indexBy(data.categories)
  const catRevenue = {}
  const productStats = {}
  for (const o of current) {
    if (o.status === "returned") continue
    for (const it of o.items) {
      const p = products[it.productId]
      if (!p) continue
      catRevenue[p.category] = (catRevenue[p.category] || 0) + it.qty * it.price
      productStats[p.id] ??= { units: 0, revenue: 0 }
      productStats[p.id].units += it.qty
      productStats[p.id].revenue += it.qty * it.price
    }
  }

  const topProducts = Object.entries(productStats)
    .map(([id, s]) => ({ ...products[id], categoryName: categories[products[id].category]?.name, ...s }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5)

  const customers = indexBy(data.customers)
  const recentOrders = data.orders.slice(0, 8).map((o) => enrichOrder(o, customers))

  const lowStock = data.products
    .filter((p) => p.stock < p.reorderLevel)
    .sort((a, b) => a.stock / a.reorderLevel - b.stock / b.reorderLevel)

  const stuck = data.orders.filter((o) => isOpen(o) && end - time(o) > 2 * DAY)

  return {
    meta: data.meta,
    user: data.user,
    period,
    periodLabel: PERIODS[period].label,
    end,
    kpis,
    trend,
    bucket: PERIODS[period].bucket,
    categories: data.categories
      .map((c) => ({ ...c, revenue: catRevenue[c.id] || 0 }))
      .filter((c) => c.revenue > 0)
      .sort((a, b) => b.revenue - a.revenue),
    topProducts,
    recentOrders,
    lowStock,
    attention: {
      pending: data.orders.filter((o) => o.status === "pending").length,
      processing: data.orders.filter((o) => o.status === "processing").length,
      stuck: stuck.length,
      returnedInPeriod: current.filter((o) => o.status === "returned").length,
      lowStock: lowStock.length,
      outOfStock: lowStock.filter((p) => p.stock === 0).length,
    },
  }
}

function enrichOrder(o, customers, products) {
  const customer = customers[o.customerId]
  return {
    ...o,
    customerName: customer?.name ?? "Guest",
    itemCount: o.items.reduce((s, it) => s + it.qty, 0),
    lines: products ? o.items.map((it) => ({ ...it, product: products[it.productId] })) : undefined,
  }
}

/**
 * Orders, newest first, enriched with customer and product data.
 * @param {{status?: string, from?: number, to?: number, q?: string}} [filters]
 */
export async function getOrders(filters = {}) {
  const data = await getData()
  const customers = indexBy(data.customers)
  const products = indexBy(data.products)
  const q = (filters.q || "").trim().toLowerCase()

  const list = data.orders
    .filter((o) => !filters.status || filters.status === "all" || o.status === filters.status)
    .filter((o) => !filters.from || Date.parse(o.date) >= filters.from)
    .filter((o) => !filters.to || Date.parse(o.date) <= filters.to)
    .map((o) => enrichOrder(o, customers, products))
    .filter((o) => !q || [o.id, o.customerName, o.city, o.payment].some((v) => v.toLowerCase().includes(q)))

  return { orders: list, end: dataEnd(data), customers, products }
}

export async function getProducts() {
  const data = await getData()
  const categories = indexBy(data.categories)
  return {
    categories: data.categories,
    products: data.products.map((p) => ({
      ...p,
      categoryName: categories[p.category]?.name ?? p.category,
      stockState: p.stock === 0 ? "out" : p.stock < p.reorderLevel ? "low" : "ok",
    })),
  }
}

export async function getCustomers() {
  const data = await getData()
  const cityRevenue = {}
  for (const o of data.orders) {
    if (o.status === "returned") continue
    cityRevenue[o.city] = (cityRevenue[o.city] || 0) + o.total
  }
  const segments = { new: 0, returning: 0 }
  for (const c of data.customers) segments[c.segment] = (segments[c.segment] || 0) + 1

  return {
    customers: data.customers,
    cities: Object.entries(cityRevenue)
      .map(([city, revenue]) => ({ city, revenue }))
      .sort((a, b) => b.revenue - a.revenue),
    segments,
    end: dataEnd(data),
  }
}

export async function getShell() {
  const data = await getData()
  const end = dataEnd(data)
  return {
    meta: data.meta,
    user: data.user,
    notifications: data.notifications,
    counts: {
      openOrders: data.orders.filter(isOpen).length,
      lowStock: data.products.filter((p) => p.stock < p.reorderLevel).length,
      stuck: data.orders.filter((o) => isOpen(o) && end - Date.parse(o.date) > 2 * DAY).length,
    },
  }
}

/**
 * Change an order's status. With the API source this PATCHes json-server;
 * with the JSON source the change is kept in memory and in localStorage.
 */
export async function updateOrderStatus(id, status) {
  const data = await getData()
  const order = data.orders.find((o) => o.id === id)
  if (!order) throw new Error(`Order ${id} not found`)

  if (CONFIG.source === "api") {
    const base = CONFIG.baseUrl.replace(/\/$/, "")
    const saved = await fetchJson(`${base}/orders/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    order.status = saved.status
  } else {
    order.status = status
    const overrides = readOverrides()
    overrides[id] = status
    localStorage.setItem(OVERRIDES_KEY, JSON.stringify(overrides))
  }
  return order
}

/** Save the signed-in user's profile: PATCH /user on the API, localStorage for JSON. */
export async function updateProfile(profile) {
  const data = await getData()
  if (CONFIG.source === "api") {
    const base = CONFIG.baseUrl.replace(/\/$/, "")
    data.user = await fetchJson(`${base}/user`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    })
  } else {
    data.user = { ...data.user, ...profile }
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  }
  return data.user
}

/** Check that a json-server base URL answers before switching to it. */
export async function testApi(baseUrl) {
  const base = baseUrl.replace(/\/$/, "")
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 4000)
  try {
    const meta = await fetchJson(`${base}/meta`, { signal: controller.signal })
    return { ok: true, meta }
  } catch (error) {
    return { ok: false, error: error.name === "AbortError" ? new Error("No answer within 4 seconds") : error }
  } finally {
    clearTimeout(timer)
  }
}

/** How many changes are saved in this browser (shown on Settings). */
export function localChangeCount() {
  return Object.keys(readOverrides()).length + (readProfile() ? 1 : 0)
}

/** Undo every change saved in this browser (Settings → Reset demo data). */
export function clearLocalChanges() {
  localStorage.removeItem(OVERRIDES_KEY)
  localStorage.removeItem(PROFILE_KEY)
  localStorage.removeItem("sp-notifications-read")
  cache = null
}

export { CONFIG }
