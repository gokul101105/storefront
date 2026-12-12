// Validates a post-login redirect target so a crafted `?from=` can never
// send a customer off-site (open-redirect). Only an exact same-origin,
// relative path is accepted; anything else (a different origin, `/login`
// itself to avoid a redirect loop, or a malformed value) falls back to
// `/account`.
export function safeReturnPath(value, fallback = '/account') {
  if (typeof value !== 'string' || !value) return fallback
  try {
    const url = new URL(value, window.location.origin)
    if (url.origin !== window.location.origin) return fallback
    const path = url.pathname + url.search + url.hash
    return path.startsWith('/login') ? fallback : path
  } catch {
    return fallback
  }
}
