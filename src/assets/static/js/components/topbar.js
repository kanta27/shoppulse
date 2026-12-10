// Topbar behaviour shared by every page (loaded from layouts/master.html).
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
