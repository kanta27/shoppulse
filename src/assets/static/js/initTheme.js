// Runs before first paint so the page never flashes the wrong theme.
// The stored preference may be "light", "dark" or "system" (see components/dark.js).
const theme = localStorage.getItem('theme')
const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
const resolved = theme === 'dark' || theme === 'light' ? theme : (prefersDark ? 'dark' : 'light')

document.documentElement.setAttribute('data-bs-theme', resolved)
