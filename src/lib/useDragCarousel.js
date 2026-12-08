import { useEffect, useRef } from 'react'

// Shared by any home-page row that scrolls one card at a time with autoplay
// and pointer-drag (used by CategoryGrid's "Shop by Category").
// The caller renders its item list TWICE back to back (so advancing one
// card at a time scrolls through the last original card straight into its
// identical duplicate, never backwards); once scrolled a full set's width
// into the duplicate, wrapIfNeeded jumps back by that width with no
// animation — since the duplicate is pixel-identical at that offset, the
// jump is invisible and the circuit looks continuous.
const AUTOPLAY_INTERVAL = 2800
const RESUME_DELAY = 4000

export function useDragCarousel(itemCount) {
  const trackRef = useRef(null)
  const drag = useRef(null)
  const autoplayTimer = useRef(null)
  const resumeTimer = useRef(null)

  function setWidth() {
    const el = trackRef.current
    const first = el?.children[0]
    const firstDuplicate = el?.children[itemCount]
    if (!first || !firstDuplicate) return 0
    return firstDuplicate.offsetLeft - first.offsetLeft
  }

  // Shared by advance() and snapToNearestCard() so both always agree on
  // exactly how wide one card-plus-gap step is.
  function getStep() {
    const el = trackRef.current
    const card = el?.children[0]
    if (!el || !card) return 0
    const gap = parseFloat(getComputedStyle(el).columnGap || getComputedStyle(el).gap || '0')
    return card.offsetWidth + gap
  }

  function advance() {
    const el = trackRef.current
    const step = getStep()
    if (!el || !step) return
    el.scrollTo({ left: el.scrollLeft + step, behavior: 'smooth' })
  }

  // After a manual drag, round the resting scroll position to the nearest
  // card boundary so a card never ends up resting half on/half off screen.
  function snapToNearestCard() {
    const el = trackRef.current
    const step = getStep()
    if (!el || !step) return
    const snapped = Math.round(el.scrollLeft / step) * step
    el.scrollTo({ left: snapped, behavior: 'smooth' })
  }

  function wrapIfNeeded() {
    const el = trackRef.current
    const width = setWidth()
    if (el && width && el.scrollLeft >= width) el.scrollLeft -= width
  }

  function startAutoplay() {
    clearInterval(autoplayTimer.current)
    autoplayTimer.current = setInterval(advance, AUTOPLAY_INTERVAL)
  }

  function pauseAutoplay() {
    clearInterval(autoplayTimer.current)
    clearTimeout(resumeTimer.current)
  }

  function scheduleResume() {
    clearTimeout(resumeTimer.current)
    resumeTimer.current = setTimeout(startAutoplay, RESUME_DELAY)
  }

  // Paused while the user is dragging and for a short grace period after,
  // so autoplay never fights a manual scroll. The wraparound check runs on
  // every scroll settle, whether that scroll came from autoplay or a drag.
  useEffect(() => {
    const el = trackRef.current
    if (!el || itemCount === 0) return
    el.addEventListener('scrollend', wrapIfNeeded)
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) startAutoplay()
    return () => {
      pauseAutoplay()
      el.removeEventListener('scrollend', wrapIfNeeded)
    }
    // startAutoplay/pauseAutoplay/wrapIfNeeded only close over refs (stable
    // across renders) and itemCount, which is already listed below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemCount])

  function onPointerDown(event) {
    const el = trackRef.current
    if (!el) return
    pauseAutoplay()
    drag.current = { startX: event.clientX, scrollLeft: el.scrollLeft, moved: false }
    el.setPointerCapture(event.pointerId)
  }

  function onPointerMove(event) {
    const el = trackRef.current
    if (!el || !drag.current) return
    const delta = event.clientX - drag.current.startX
    if (Math.abs(delta) > 3) drag.current.moved = true
    el.scrollLeft = drag.current.scrollLeft - delta
  }

  function onPointerUp(event) {
    // Guards against a duplicate/reentrant call — e.g. a pointerleave firing
    // right after pointerup once capture is released below — so cleanup
    // (critically, scheduleResume) only ever runs once per real drag.
    if (!drag.current) return
    const el = trackRef.current
    try {
      el?.releasePointerCapture(event.pointerId)
    } catch {
      // Already released — releasePointerCapture throws if the pointer isn't
      // currently captured, which would otherwise abort this function before
      // reaching scheduleResume() below, leaving autoplay paused forever.
    }
    // Only a real drag needs correcting back onto a card boundary — a plain
    // click/tap shouldn't trigger a scroll animation.
    if (drag.current.moved) snapToNearestCard()
    drag.current = null
    scheduleResume()
  }

  function onClickCapture(event) {
    // A drag that ended on top of a link shouldn't trigger navigation.
    if (drag.current?.moved) event.preventDefault()
  }

  return { trackRef, onPointerDown, onPointerMove, onPointerUp, onClickCapture }
}
