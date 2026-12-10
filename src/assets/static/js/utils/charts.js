// ApexCharts helpers. Charts take their colours from CSS custom properties set in
// scss/pages/_shoppulse.scss, and are re-rendered whenever data-bs-theme changes,
// so no chart stays light on a dark page.

const registry = new Map() // element -> { chart, build }

/** Read the theme tokens of the current theme. */
export function themeColors() {
  const css = getComputedStyle(document.body)
  const v = (name) => css.getPropertyValue(name).trim()
  const dark = document.documentElement.getAttribute("data-bs-theme") === "dark"
  return {
    dark,
    primary: v("--sp-primary"),
    success: v("--sp-success"),
    warning: v("--sp-warning"),
    danger: v("--sp-danger"),
    info: v("--sp-info"),
    ink: v("--sp-ink"),
    muted: v("--sp-muted"),
    line: v("--sp-line"),
    card: v("--sp-card"),
    series: [v("--sp-primary"), v("--sp-info"), v("--sp-chart-3"), v("--sp-chart-4"), v("--sp-chart-5"), v("--sp-chart-6")],
  }
}

/** Shared base options; page options are merged over these. */
export function baseOptions(c = themeColors()) {
  return {
    chart: {
      fontFamily: "Nunito, system-ui, sans-serif",
      foreColor: c.muted,
      background: "transparent",
      toolbar: { show: false },
      zoom: { enabled: false },
      animations: { enabled: !matchMedia("(prefers-reduced-motion: reduce)").matches, speed: 400 },
    },
    theme: { mode: c.dark ? "dark" : "light" },
    grid: { borderColor: c.line, strokeDashArray: 4, padding: { left: 8, right: 8 } },
    dataLabels: { enabled: false },
    legend: { labels: { colors: c.ink }, fontWeight: 600 },
    tooltip: { theme: c.dark ? "dark" : "light" },
    xaxis: { axisBorder: { show: false }, axisTicks: { show: false } },
    states: { active: { filter: { type: "none" } } },
  }
}

function isObject(x) {
  return x && typeof x === "object" && !Array.isArray(x)
}
function merge(target, source) {
  const out = { ...target }
  for (const [k, v] of Object.entries(source)) out[k] = isObject(v) && isObject(out[k]) ? merge(out[k], v) : v
  return out
}

/**
 * Render (or re-render) a chart into el.
 * @param {HTMLElement} el
 * @param {(colors: ReturnType<typeof themeColors>) => object} build returns ApexCharts options for the given colours
 */
export function renderChart(el, build) {
  if (!el || !window.ApexCharts) return null
  destroyChart(el)
  el.innerHTML = ""
  const colors = themeColors()
  const chart = new window.ApexCharts(el, merge(baseOptions(colors), build(colors)))
  chart.render()
  registry.set(el, { chart, build })
  return chart
}

export function destroyChart(el) {
  const entry = registry.get(el)
  if (entry) {
    entry.chart.destroy()
    registry.delete(el)
  }
}

function rerenderAll() {
  for (const [el, { build }] of [...registry]) {
    if (document.body.contains(el)) renderChart(el, build)
    else registry.delete(el)
  }
}

// Re-render every registered chart when the theme attribute flips.
new MutationObserver(rerenderAll).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["data-bs-theme"],
})

/** Chart height per breakpoint (charts are always width 100%). */
export const chartHeight = (mobile, desktop) => (window.matchMedia("(min-width: 768px)").matches ? desktop : mobile)
