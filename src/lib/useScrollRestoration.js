import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

const STORAGE_PREFIX = 'scrollY:'

function readScroll(key) {
  try {
    const value = sessionStorage.getItem(STORAGE_PREFIX + key)
    return value ? Number(value) : 0
  } catch {
    return 0
  }
}

function writeScroll(key, y) {
  try {
    sessionStorage.setItem(STORAGE_PREFIX + key, String(y))
  } catch {
    // sessionStorage unavailable (private mode, quota) — saving is best-effort
  }
}

// Pairs with `window.history.scrollRestoration = 'manual'` (set in main.jsx):
// the browser never does its own delayed restore, so late-loading images or
// products can't drag the page back down after we've placed it. New pages
// (and a fresh load/refresh) start at the top, Back/Forward restores where
// the user was, and #section links still scroll to that section.
export function useScrollRestoration() {
  const location = useLocation()
  const navigationType = useNavigationType()
  const isFirstRun = useRef(true)
  const activeKey = useRef(location.key)

  useEffect(() => {
    activeKey.current = location.key
    let frame = 0
    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        writeScroll(activeKey.current, window.scrollY)
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [location.key])

  useEffect(() => {
    if (location.hash) {
      requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView())
      isFirstRun.current = false
      return
    }

    if (!isFirstRun.current && navigationType === 'POP') {
      const y = readScroll(location.key)
      window.scrollTo(0, y)
      // Re-apply once more after layout settles in case the page was still
      // short (async content not back yet) and the first call got clamped.
      requestAnimationFrame(() => window.scrollTo(0, y))
    } else {
      window.scrollTo(0, 0)
    }
    isFirstRun.current = false
  }, [location, navigationType])
}
