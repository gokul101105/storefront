import { useEffect, useRef, useState } from 'react'

const TOP_OFFSET = 48
const THRESHOLD = 5

export function useHideOnScroll() {
  const [hidden, setHidden] = useState(false)
  // The scroll position the last decision was measured against. Moved every
  // time a decision fires — including a repeat "still scrolling down" one
  // that doesn't flip the boolean — never only on an actual state change.
  // Otherwise, while continuously hidden during a long scroll down, this
  // would stay frozen at wherever hiding first fired, and reversing
  // direction later would be measured against that far-away, stale point
  // instead of where the user actually is now.
  const lastY = useRef(0)

  useEffect(() => {
    lastY.current = window.scrollY
    let frame = 0

    function update() {
      frame = 0
      const y = Math.max(0, window.scrollY)

      // Near the top only forces the menu visible as a safety net — it's
      // not how showing normally happens; the delta check below does that
      // from anywhere on the page.
      if (y <= TOP_OFFSET) {
        setHidden(false)
        lastY.current = y
        return
      }

      const delta = y - lastY.current
      if (delta > THRESHOLD) {
        setHidden(true)
        lastY.current = y
      } else if (delta < -THRESHOLD) {
        setHidden(false)
        lastY.current = y
      }
    }

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return hidden
}
