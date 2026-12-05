import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../shared/EmptyState'
import ImageWithFallback from '../shared/ImageWithFallback'

// Mongo-backed categories only serialize `_id`; fall back across both so a
// seeded/demo category (plain `id`) and a live one (`_id`) both get a stable key.
const categoryKey = (category) => category.id ?? category._id

const AUTOPLAY_INTERVAL = 2800
const RESUME_DELAY = 4000

export default function CategoryGrid({ categories }) {
  const trackRef = useRef(null)
  const drag = useRef(null)
  const autoplayTimer = useRef(null)
  const resumeTimer = useRef(null)

  // The track renders the category list twice back to back (see the render
  // below), so advancing one card at a time scrolls 1, 2, 3 … through the
  // last original card and straight on into its identical duplicate —
  // never backwards. Once scrolled a full set's width into the duplicate,
  // we jump back by that same width with no animation; since the duplicate
  // is pixel-identical to the original at that offset, the jump is
  // invisible and the circuit (…, 9th, 10th, 1st, 2nd, …) looks continuous.
  function setWidth() {
    const el = trackRef.current
    const first = el?.children[0]
    const firstDuplicate = el?.children[categories.length]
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
    if (!el || categories.length === 0) return
    el.addEventListener('scrollend', wrapIfNeeded)
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) startAutoplay()
    return () => {
      pauseAutoplay()
      el.removeEventListener('scrollend', wrapIfNeeded)
    }
    // startAutoplay/pauseAutoplay/wrapIfNeeded only close over refs (stable
    // across renders) and categories.length, which is already listed below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories.length])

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
    const el = trackRef.current
    el?.releasePointerCapture(event.pointerId)
    // Only a real drag needs correcting back onto a card boundary — a plain
    // click/tap shouldn't trigger a scroll animation.
    if (drag.current?.moved) snapToNearestCard()
    drag.current = null
    scheduleResume()
  }

  function onClickCapture(event) {
    // A drag that ended on top of a link shouldn't trigger navigation.
    if (drag.current?.moved) event.preventDefault()
  }

  return (
    <section className="wrap section" id="categories">
      <div className="category-head">
        <p className="category-eyebrow">Shop by</p>
        <h2>Category</h2>
      </div>
      {categories.length === 0 ? (
        <EmptyState title="No categories" text="Categories will appear here when the catalogue is available." />
      ) : (
        <div
          className="category-grid"
          ref={trackRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          onClickCapture={onClickCapture}
        >
          {/* The list is rendered twice so the autoplay loop (see above) can always
              scroll forward into an identical duplicate instead of snapping
              backward. The duplicate is real markup (so its images are already
              loaded and ready the instant autoplay reaches it) but is hidden
              from screen readers and keyboard tabbing — it's the same 10
              categories, not 20. */}
          {[...categories, ...categories].map((category, i) => {
            const duplicate = i >= categories.length
            return (
              <Link
                className="category"
                key={`${categoryKey(category)}-${duplicate ? 'dup' : 'orig'}`}
                to={`/shop?category=${category.slug}`}
                draggable={false}
                aria-hidden={duplicate || undefined}
                tabIndex={duplicate ? -1 : undefined}
              >
                <h3>{category.name}</h3>
                <ImageWithFallback
                  src={category.imageUrl}
                  alt=""
                  width="480"
                  height="560"
                  draggable={false}
                  onContextMenu={(event) => event.preventDefault()}
                />
              </Link>
            )
          })}
        </div>
      )}
    </section>
  )
}
