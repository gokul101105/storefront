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
const DRAG_THRESHOLD = 3

export function useDragCarousel(itemCount) {
  const trackRef = useRef(null)
  const drag = useRef(null)
  const suppressClick = useRef(false)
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
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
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
    startAutoplay()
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
    if (!el || !event.isPrimary || event.button !== 0 || drag.current) return
    pauseAutoplay()
    suppressClick.current = false
    const scrollLeft = el.scrollLeft
    el.scrollTo({ left: scrollLeft, behavior: 'auto' })
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      scrollLeft,
      moved: false,
    }
  }

  function onPointerMove(event) {
    const el = trackRef.current
    const gesture = drag.current
    if (!el || gesture?.pointerId !== event.pointerId) return
    const deltaX = event.clientX - gesture.startX
    if (!gesture.moved) {
      const deltaY = event.clientY - gesture.startY
      if (Math.abs(deltaX) <= Math.max(DRAG_THRESHOLD, Math.abs(deltaY))) return
      // Capturing on pointerdown retargets the click away from the category link.
      el.setPointerCapture(event.pointerId)
      gesture.moved = true
    }
    el.scrollLeft = gesture.scrollLeft - deltaX
  }

  function onPointerEnd(event) {
    const gesture = drag.current
    if (gesture?.pointerId !== event.pointerId) return
    drag.current = null
    suppressClick.current = gesture.moved
    if (gesture.moved) snapToNearestCard()
    scheduleResume()
  }

  function onClickCapture(event) {
    // Click follows pointerup. Keyboard activation has no pointer click count.
    if (!suppressClick.current || event.detail === 0) return
    suppressClick.current = false
    event.preventDefault()
  }

  return { trackRef, onPointerDown, onPointerMove, onPointerEnd, onClickCapture }
}
