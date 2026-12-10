// Settings page: profile form (Parsley validation), appearance preferences,
// data-source switch (static JSON or json-server) and a reset for local demo changes.
import { getData, updateProfile, testApi, localChangeCount, clearLocalChanges, CONFIG } from "../services/api.js"
import { currencyDisplay } from "../utils/format.js"
import { toast } from "../utils/ui.js"

const $ = (selector) => document.querySelector(selector)
const FLASH_KEY = "sp-flash"

/* ---------- Profile ---------- */

const form = $("#profile-form")
const fields = ["name", "email", "role", "phone"]
let saved = {}

const parsley = window.jQuery(form).parsley({
  errorClass: "is-invalid",
  successClass: "is-valid",
  classHandler: (field) => field.$element,
  errorsContainer: (field) => field.$element.closest(".form-group"),
  errorsWrapper: '<div class="invalid-feedback d-block"></div>',
  errorTemplate: "<span></span>",
  trigger: "change",
  focus: "first",
})

function fillProfile(user) {
  saved = Object.fromEntries(fields.map((key) => [key, user[key] || ""]))
  for (const key of fields) form.elements[key].value = saved[key]
  parsley.reset()
}

function showUserInTopbar(user) {
  document.querySelectorAll("[data-user-name]").forEach((el) => (el.textContent = user.name))
  document.querySelectorAll("[data-user-role]").forEach((el) => (el.textContent = user.role))
}

function setBusy(button, busy, label) {
  button.disabled = busy
  if (busy) {
    button.dataset.label = button.textContent
    button.innerHTML = `<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>${label}`
  } else if (button.dataset.label) {
    button.textContent = button.dataset.label
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault()
  if (!parsley.validate()) return

  const profile = Object.fromEntries(fields.map((key) => [key, form.elements[key].value.trim()]))
  const button = $("#profile-save")
  setBusy(button, true, "Saving")
  try {
    const user = await updateProfile(profile)
    fillProfile(user)
    showUserInTopbar(user)
    renderLocalChanges()
    toast("Profile saved")
  } catch (error) {
    toast(`Could not save the profile. ${error.message}`, "error")
  } finally {
    setBusy(button, false)
  }
})

form.addEventListener("reset", (event) => {
  event.preventDefault()
  fillProfile(saved)
})

/* ---------- Appearance ---------- */

function checkRadio(name, value) {
  const input = document.querySelector(`input[name="${name}"][value="${value}"]`)
  if (input) input.checked = true
}

checkRadio("theme", localStorage.getItem("theme") || "system")
document.querySelectorAll('input[name="theme"]').forEach((input) =>
  input.addEventListener("change", () => window.shopPulseTheme.setTheme(input.value, true))
)
// keep the radios in step with the topbar toggle
document.addEventListener("themechange", (event) => checkRadio("theme", event.detail.preference))

checkRadio("currency", currencyDisplay())
document.querySelectorAll('input[name="currency"]').forEach((input) =>
  input.addEventListener("change", () => {
    localStorage.setItem("sp-currency", input.value)
    toast(input.value === "compact" ? "Amounts will show as ₹1.2L" : "Amounts will show in full, like ₹1,24,500")
  })
)

/* ---------- Data source ---------- */

const apiUrl = $("#api-url")
const apiStatus = $("#api-status")
apiUrl.value = CONFIG.baseUrl
checkRadio("source", CONFIG.source)

// The URL and connection test only matter for the mock API
function syncApiFields() {
  const api = document.querySelector('input[name="source"]:checked')?.value === "api"
  apiUrl.disabled = !api
  $("#api-test").disabled = !api
  if (!api) apiStatus.textContent = ""
}
document.querySelectorAll('input[name="source"]').forEach((input) => input.addEventListener("change", syncApiFields))
syncApiFields()

function showApiStatus(result) {
  apiStatus.className = `small mt-2 mb-0 ${result.ok ? "text-success" : "text-danger"}`
  apiStatus.innerHTML = result.ok
    ? '<i class="bi bi-check-circle-fill me-1" aria-hidden="true"></i>Connected. The mock API is answering.'
    : `<i class="bi bi-x-circle-fill me-1" aria-hidden="true"></i>Could not reach the API (${result.error.message}). Start it with <code>npm run api</code> and try again.`
}

async function runTest() {
  const button = $("#api-test")
  setBusy(button, true, "Testing")
  apiStatus.className = "small mt-2 mb-0 sp-muted"
  apiStatus.textContent = "Checking…"
  const result = await testApi(apiUrl.value.trim())
  showApiStatus(result)
  setBusy(button, false)
  return result
}

$("#api-test").addEventListener("click", runTest)

$("#source-apply").addEventListener("click", async () => {
  const source = document.querySelector('input[name="source"]:checked').value
  const url = apiUrl.value.trim() || "http://localhost:3001"
  if (!/^https?:\/\/\S+$/.test(url)) {
    apiStatus.className = "small mt-2 mb-0 text-danger"
    apiStatus.textContent = "Enter a full URL that starts with http:// or https://."
    apiUrl.focus()
    return
  }
  if (source === "api" && !(await runTest()).ok) return

  localStorage.setItem("sp-source", source)
  localStorage.setItem("sp-api-url", url)
  sessionStorage.setItem(
    FLASH_KEY,
    source === "api" ? "Now loading data from the mock API" : "Now loading data from data.json"
  )
  location.reload()
})

/* ---------- Demo data ---------- */

function renderLocalChanges() {
  const count = localChangeCount()
  const el = $("#local-changes")
  if (CONFIG.source === "api") {
    el.textContent = "With the mock API, changes live on the server. Restart npm run api to start from the original data."
    $("#reset-data").disabled = count === 0
    return
  }
  el.textContent = count
    ? `${count} ${count === 1 ? "change is" : "changes are"} saved in this browser (order statuses and profile).`
    : "No changes saved in this browser."
  $("#reset-data").disabled = count === 0
}

const resetModal = window.bootstrap.Modal.getOrCreateInstance("#reset-modal")
$("#reset-data").addEventListener("click", () => resetModal.show())
$("#reset-confirm").addEventListener("click", async () => {
  clearLocalChanges()
  resetModal.hide()
  const data = await getData({ force: true })
  fillProfile(data.user)
  showUserInTopbar(data.user)
  renderLocalChanges()
  toast("Demo data reset")
})

/* ---------- Start ---------- */

const flash = sessionStorage.getItem(FLASH_KEY)
if (flash) {
  sessionStorage.removeItem(FLASH_KEY)
  toast(flash)
}

renderLocalChanges()
getData()
  .then((data) => fillProfile(data.user))
  .catch((error) => {
    toast(`Could not load your profile. ${error.message}`, "error")
    if (CONFIG.source === "api") showApiStatus({ ok: false, error })
  })
