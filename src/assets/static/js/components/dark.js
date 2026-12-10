// Mazer's light/dark theme switcher, extended for ShopPulse:
// - a topbar button (#theme-toggle) replaces the sidebar switch, the old #toggle-dark switch still works
// - "system" is a valid stored preference (Settings page) and follows prefers-color-scheme
// - a "themechange" event lets charts re-render with theme colours
const THEME_KEY = "theme"
const systemQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null

function resolveTheme(pref) {
  if (pref === "dark" || pref === "light") return pref
  return systemQuery && systemQuery.matches ? "dark" : "light"
}

function toggleDarkTheme() {
  setTheme(
    document.documentElement.getAttribute("data-bs-theme") === "dark" ? "light" : "dark",
    true
  )
}

/**
 * Set theme for mazer
 * @param {"dark"|"light"|"system"} theme
 * @param {boolean} persist
 */
function setTheme(theme, persist = false) {
  const resolved = resolveTheme(theme)
  document.body.classList.remove("light", "dark")
  document.body.classList.add(resolved)
  document.documentElement.setAttribute("data-bs-theme", resolved)

  if (persist) {
    localStorage.setItem(THEME_KEY, theme)
  }
  syncToggles(resolved)
  document.dispatchEvent(new CustomEvent("themechange", { detail: { theme: resolved, preference: theme } }))
}

function syncToggles(resolved) {
  const isDark = resolved === "dark"
  const legacy = document.getElementById("toggle-dark")
  if (legacy) legacy.checked = isDark

  const button = document.getElementById("theme-toggle")
  if (button) {
    button.setAttribute("aria-pressed", String(isDark))
    button.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode")
    const icon = button.querySelector("[data-theme-icon]")
    if (icon) icon.className = isDark ? "bi bi-sun" : "bi bi-moon-stars"
  }
}

/**
 * Init theme from the stored preference, falling back to the OS setting
 */
function initTheme() {
  const stored = localStorage.getItem(THEME_KEY) || "system"
  if (systemQuery) {
    systemQuery.addEventListener("change", () => {
      if ((localStorage.getItem(THEME_KEY) || "system") === "system") setTheme("system")
    })
  }
  return setTheme(stored)
}

window.addEventListener("DOMContentLoaded", () => {
  syncToggles(document.documentElement.getAttribute("data-bs-theme"))

  const legacy = document.getElementById("toggle-dark")
  if (legacy) {
    legacy.addEventListener("input", (e) => setTheme(e.target.checked ? "dark" : "light", true))
  }
  const button = document.getElementById("theme-toggle")
  if (button) button.addEventListener("click", toggleDarkTheme)
})

window.shopPulseTheme = { setTheme, toggleDarkTheme, resolveTheme }

initTheme()
