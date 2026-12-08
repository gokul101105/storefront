const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

async function getJson(path, label) {
  const response = await fetch(`${API_URL}${path}`)
  if (!response.ok) throw new Error(`Could not load ${label}.`)
  return response.json()
}

export function getTopBarMessages() {
  return getJson('/api/topbar?active=true', 'top bar messages')
}

// The nav, drawer and footer all read the same menu, so the request is shared
// instead of fired once per consumer.
let menuRequest = null

export function getMenuLinks() {
  menuRequest ??= getJson('/api/menu?active=true', 'menu').catch((error) => {
    menuRequest = null
    throw error
  })
  return menuRequest
}

// Homepage product sections, admin-managed separately from nav/footer links
// (the two are mutually exclusive on the backend — see menuController.js).
export function getHomeSections() {
  return getJson('/api/menu?active=true&section=true', 'homepage sections')
}
