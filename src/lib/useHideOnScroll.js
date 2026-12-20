import { useEffect, useRef, useState } from 'react'

const TOP_OFFSET = 48
const DOWN_DELTA = 6
const UP_DELTA = 4

export function useHideOnScroll() {
  const [hidden, setHidden] = useState(false)
  const lastY = useRef(0)

  useEffect(() => {
    lastY.current = window.scrollY
    let frame = 0

    function update() {
      frame = 0
      const y = window.scrollY
      const delta = y - lastY.current
      if (y <= TOP_OFFSET) {
        setHidden(false)
      } else if (delta > DOWN_DELTA) {
        setHidden(true)
      } else if (delta < -UP_DELTA) {
        setHidden(false)
      }
      lastY.current = y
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
