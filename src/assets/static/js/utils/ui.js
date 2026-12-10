// Loading, empty and error states shared by every data component, plus toasts.
import { esc } from "./format.js"

const skeletons = new WeakMap()

/**
 * Show the loading skeleton. The first call remembers the skeleton markup that the page's HTML
 * ships with, so a Retry can bring the same skeleton back (same size, no layout jump).
 */
export function showSkeleton(el) {
  if (!el) return
  if (!skeletons.has(el)) skeletons.set(el, el.innerHTML)
  el.innerHTML = skeletons.get(el)
  el.setAttribute("aria-busy", "true")
}

function done(el) {
  el.removeAttribute("aria-busy")
}

/**
 * Error card with a Retry button that calls the render function again.
 * @param {HTMLElement} el
 * @param {Function} retryFn
 * @param {Error|string} [error]
 */
export function showError(el, retryFn, error) {
  if (!el) return
  done(el)
  const message = error?.message || error || "Something went wrong."
  el.innerHTML = `
    <div class="sp-state is-error" role="alert">
      <i class="bi bi-exclamation-octagon" aria-hidden="true"></i>
      <p class="sp-state__title">Couldn't load this data</p>
      <p class="small">${esc(message)}</p>
      <button type="button" class="btn btn-sm btn-outline-primary mt-1" data-retry>
        <i class="bi bi-arrow-clockwise me-1" aria-hidden="true"></i>Retry
      </button>
    </div>`
  el.querySelector("[data-retry]").addEventListener("click", () => retryFn(), { once: true })
}

/**
 * Empty state: an icon, one line of text and an optional action (e.g. reset filters).
 * @param {HTMLElement} el
 * @param {{title?: string, message?: string, icon?: string, actionLabel?: string, onAction?: Function}} [opts]
 */
export function showEmpty(el, { title = "Nothing here yet", message = "", icon = "inbox", actionLabel, onAction } = {}) {
  if (!el) return
  done(el)
  el.innerHTML = `
    <div class="sp-state" role="status">
      <i class="bi bi-${icon}" aria-hidden="true"></i>
      <p class="sp-state__title">${esc(title)}</p>
      ${message ? `<p class="small">${esc(message)}</p>` : ""}
      ${actionLabel ? `<button type="button" class="btn btn-sm btn-outline-primary mt-1" data-empty-action>${esc(actionLabel)}</button>` : ""}
    </div>`
  if (actionLabel && onAction) el.querySelector("[data-empty-action]").addEventListener("click", onAction, { once: true })
}

/** Replace a container's content with rendered HTML and clear the busy flag. */
export function fill(el, html) {
  done(el)
  el.innerHTML = html
}

/**
 * Run a loader with the three states wired in:
 * skeleton before, render on success, error card with Retry on failure.
 * When a page shows one error for a failed shared load, it marks the error with
 * `handledByPage`; the other sections then show a quiet "Not loaded" line instead
 * of repeating the same error card.
 * @param {HTMLElement} el
 * @param {() => Promise<void>} task  should render into el itself
 * @param {{onRetry?: Function, page?: boolean}} [opts]  page: this section reports page-level errors
 */
export async function withStates(el, task, { onRetry, page = false } = {}) {
  const run = async () => {
    showSkeleton(el)
    try {
      await task()
      done(el)
    } catch (error) {
      if (error?.handledByPage && !page) {
        done(el)
        el.innerHTML = '<p class="sp-state is-quiet small mb-0">Not loaded</p>'
        return
      }
      console.error(error)
      showError(el, onRetry || run, error)
    }
  }
  return run()
}

/**
 * Toast notification (Toastify ships with Mazer and is loaded in master.html).
 * @param {string} message
 * @param {"success"|"error"|"info"|"warning"} [type]
 */
export function toast(message, type = "success") {
  if (!window.Toastify) return console.info(message)
  const icon = { success: "check-circle-fill", error: "x-octagon-fill", info: "info-circle-fill", warning: "exclamation-triangle-fill" }[type]
  const node = document.createElement("div")
  node.className = "sp-toast"
  node.setAttribute("role", type === "error" ? "alert" : "status")
  node.innerHTML = `<i class="bi bi-${icon}" aria-hidden="true"></i><span>${esc(message)}</span>`
  window.Toastify({
    node,
    duration: 3500,
    gravity: "bottom",
    position: "right",
    close: true,
    className: `sp-toast-wrap is-${type}`,
    stopOnFocus: true,
  }).showToast()
}
