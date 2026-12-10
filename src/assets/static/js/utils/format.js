// Formatting helpers: INR with Indian digit grouping, numbers, percentages, dates (Day.js) and status badges.
// Day.js is loaded as a global by layouts/master.html (it ships with Mazer).

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })
const num = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 })
const dec1 = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1, minimumFractionDigits: 1 })

/** "full" (₹3,20,462) or "compact" (₹3.2L), chosen on the Settings page */
export const currencyDisplay = () => {
  try { return localStorage.getItem("sp-currency") || "full" } catch { return "full" }
}

/**
 * Format rupees.
 * @param {number} value
 * @param {{compact?: boolean}} [opts] compact uses lakh (L) and crore (Cr)
 */
export function formatINR(value, { compact = currencyDisplay() === "compact" } = {}) {
  if (value == null || Number.isNaN(value)) return "—"
  if (compact) {
    const abs = Math.abs(value)
    if (abs >= 1e7) return `₹${dec1.format(value / 1e7)}Cr`
    if (abs >= 1e5) return `₹${dec1.format(value / 1e5)}L`
    if (abs >= 1e3) return `₹${dec1.format(value / 1e3)}K`
  }
  return inr.format(Math.round(value))
}

/** Axis labels: always compact */
export const formatINRShort = (value) => formatINR(value, { compact: true })

export const formatNumber = (value) => (value == null ? "—" : num.format(value))

/** 0.064 → "6.4%" */
export const formatPct = (ratio, digits = 1) =>
  ratio == null || !Number.isFinite(ratio) ? "—" : `${(ratio * 100).toFixed(digits)}%`

/**
 * @param {string|number|Date} value
 * @param {string} [pattern] Day.js format string
 */
export function formatDate(value, pattern = "D MMM YYYY") {
  if (!value) return "—"
  return window.dayjs ? window.dayjs(value).format(pattern) : new Date(value).toLocaleDateString("en-IN")
}

export const formatDateTime = (value) => formatDate(value, "D MMM YYYY, h:mm A")

/** "3 hours ago", relative to a reference time (the dataset's "now") */
export function fromNow(value, reference) {
  if (!window.dayjs) return formatDate(value)
  const d = window.dayjs(value)
  return d.from ? d.from(window.dayjs(reference ?? Date.now())) : d.format("D MMM")
}

/**
 * Change against the previous period.
 * @returns {{ratio: number|null, text: string, direction: "up"|"down"|"flat"}}
 */
export function change(value, previous) {
  if (!previous) return { ratio: null, text: "new", direction: "flat" }
  const ratio = (value - previous) / previous
  const direction = Math.abs(ratio) < 0.0005 ? "flat" : ratio > 0 ? "up" : "down"
  return { ratio, text: `${ratio > 0 ? "+" : ""}${(ratio * 100).toFixed(1)}%`, direction }
}

export const STATUS = {
  pending: { label: "Pending", icon: "hourglass-split" },
  processing: { label: "Processing", icon: "gear" },
  shipped: { label: "Shipped", icon: "truck" },
  delivered: { label: "Delivered", icon: "check2-circle" },
  returned: { label: "Returned", icon: "arrow-counterclockwise" },
}

/** Pill markup for an order status (colours live in scss/pages/_shoppulse.scss) */
export function statusBadge(status) {
  const s = STATUS[status] ?? { label: status }
  return `<span class="sp-status is-${status}">${s.label}</span>`
}

export function stockBadge(product) {
  if (product.stock === 0) return `<span class="sp-stock is-out">Out of stock</span>`
  if (product.stock < product.reorderLevel) return `<span class="sp-stock is-low">Low · ${product.stock} left</span>`
  return `<span class="sp-stock is-ok">In stock · ${product.stock}</span>`
}

/** Escape text before putting it into template-literal HTML */
export function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c])
}

export function greeting(hour) {
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}
