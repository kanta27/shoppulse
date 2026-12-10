// Topbar and sidebar bindings shared by every page (loaded from layouts/master.html):
// user menu, notifications, sidebar count badges and the data-source card.
import { getShell, CONFIG } from "../services/api.js"
import { esc, formatDate, fromNow } from "../utils/format.js"

const READ_KEY = "sp-notifications-read"
const ICONS = { stock: "box-seam", order: "receipt", report: "graph-up-arrow" }

// Press "/" anywhere outside a field to jump to the global search.
document.addEventListener("keydown", (event) => {
  const tag = (event.target.tagName || "").toLowerCase()
  const typing = ["input", "textarea", "select"].includes(tag) || event.target.isContentEditable
  if (event.key === "/" && !typing) {
    const search = document.getElementById("global-search")
    if (search && search.offsetParent !== null) {
      event.preventDefault()
      search.focus()
    }
  }
})

const readIds = () => {
  try { return new Set(JSON.parse(localStorage.getItem(READ_KEY)) || []) } catch { return new Set() }
}

function renderNotifications(items, now) {
  const list = document.querySelector("[data-notif-list]")
  const badge = document.querySelector("[data-notif-count]")
  if (!list) return
  const read = readIds()
  const unread = items.filter((n) => !n.read && !read.has(n.id))

  if (badge) {
    badge.textContent = unread.length
    badge.classList.toggle("d-none", unread.length === 0)
    document.getElementById("notif-toggle")?.setAttribute("aria-label", `Notifications, ${unread.length} unread`)
  }
  if (!items.length) {
    list.innerHTML = `<li class="px-3 py-3 small text-muted">You're all caught up.</li>`
    return
  }
  list.innerHTML = items
    .map((n) => {
      const isUnread = !n.read && !read.has(n.id)
      return `<li>
        <a class="sp-notif ${isUnread ? "is-unread" : ""}" href="${esc(n.link || "#")}">
          <span class="sp-notif__icon"><i class="bi bi-${ICONS[n.type] || "bell"}" aria-hidden="true"></i></span>
          <span>
            <span class="sp-notif__text d-block small">${esc(n.text)}</span>
            <span class="small text-muted">${fromNow(n.time, now)}</span>
          </span>
        </a>
      </li>`
    })
    .join("")
}

async function init() {
  const sourceLabel = document.querySelector("[data-source-label]")
  const sourceDate = document.querySelector("[data-source-date]")
  const dot = document.querySelector("[data-source-card] .sp-dot")
  try {
    const { meta, user, notifications, counts } = await getShell()
    const now = Date.parse(`${meta.generatedAt}T23:59:59+05:30`)

    document.querySelectorAll("[data-user-name]").forEach((el) => (el.textContent = user.name))
    document.querySelectorAll("[data-user-role]").forEach((el) => (el.textContent = user.role))
    document.querySelectorAll("[data-user-avatar]").forEach((el) => {
      el.src = user.avatar
      el.alt = ""
    })

    const setCount = (key, value) => {
      const el = document.querySelector(`[data-nav-count="${key}"]`)
      if (!el) return
      el.textContent = value
      el.classList.toggle("d-none", !value)
    }
    setCount("orders", counts.openOrders)
    setCount("lowstock", counts.lowStock)

    renderNotifications(notifications, now)
    document.querySelector("[data-notif-read]")?.addEventListener("click", () => {
      localStorage.setItem(READ_KEY, JSON.stringify(notifications.map((n) => n.id)))
      renderNotifications(notifications, now)
    })

    // Plain words for the ops manager; the technical source name lives on Settings
    if (sourceLabel) sourceLabel.textContent = CONFIG.source === "api" ? "Live sample data" : "Sample data"
    if (sourceDate) sourceDate.textContent = `As of ${formatDate(meta.generatedAt)}`
    dot?.classList.toggle("is-api", CONFIG.source === "api")
  } catch (error) {
    if (sourceLabel) sourceLabel.textContent = "Data unavailable"
    if (sourceDate) sourceDate.textContent = CONFIG.source === "api" ? `Is the mock API running at ${CONFIG.baseUrl}?` : "Reload the page or check Settings"
    dot?.classList.add("is-error")
    const list = document.querySelector("[data-notif-list]")
    if (list) list.innerHTML = `<li class="px-3 py-3 small text-muted">Notifications couldn't load.</li>`
  }
}

init()
