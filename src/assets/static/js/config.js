// ShopPulse runtime configuration.
//
// source: "json" reads assets/static/data/data.json (works on GitHub Pages, no server needed)
//         "api"  calls the json-server mock started with `npm run api`
// Change the default here, or switch at runtime on the Settings page (saved in localStorage).
const stored = (key) => {
  try { return localStorage.getItem(key) } catch { return null }
}

export const CONFIG = {
  source: stored("sp-source") || "json",
  baseUrl: stored("sp-api-url") || "http://localhost:3001",
  dataUrl: "assets/static/data/data.json",
  // Small artificial delay so loading skeletons are visible in the demo. Set to 0 to disable.
  latency: 350,
  // Developer switch for the UX states: add ?simulate=error or ?simulate=empty to any page URL.
  simulate: new URLSearchParams(location.search).get("simulate"),
}
