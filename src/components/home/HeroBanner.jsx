import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

const AUTOPLAY_MS = 6000
const RESUME_DELAY_MS = 4000
const COMMIT_THRESHOLD = 0.25 // fraction of slide width needed to commit to the next/prev slide

// Chosen per-banner in admin — presets only (no free colour picker), to stay
// within the brand's monochrome palette where colour comes only from photos.
const BUTTON_COLOR_CLASSES = {
  white: 'button white',
  dark: 'button dark',
  outline: 'button outline-light',
}

export default function HeroBanner({ banners }) {
  const [index, setIndex] = useState(0)
  const [dragPx, setDragPx] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const drag = useRef(null)
  const dragPxRef = useRef(0)
  const dragFrame = useRef(null)
  const trackRef = useRef(null)
  const autoplayTimer = useRef(null)
  const resumeTimer = useRef(null)
  // Outlives drag.current (which is cleared on pointerup, before the
  // synthetic click fires) so onClickCapture can still tell a real drag from
  // a plain click at the moment the click event actually arrives.
  const suppressClick = useRef(false)

  function startAutoplay() {
    clearInterval(autoplayTimer.current)
    if (!banners || banners.length <= 1) return
    autoplayTimer.current = setInterval(() => {
      setIndex((i) => (i + 1) % banners.length)
    }, AUTOPLAY_MS)
  }

  function pauseAutoplay() {
    clearInterval(autoplayTimer.current)
    clearTimeout(resumeTimer.current)
  }

  function scheduleResume() {
    clearTimeout(resumeTimer.current)
    resumeTimer.current = setTimeout(startAutoplay, RESUME_DELAY_MS)
  }

  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) startAutoplay()
    return () => {
      pauseAutoplay()
      if (dragFrame.current) cancelAnimationFrame(dragFrame.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [banners?.length])

  if (banners === null) return <section className="hero skeleton-block" aria-hidden="true" />

  if (banners.length === 0) return null

  function goTo(nextIndex) {
    setIndex((nextIndex + banners.length) % banners.length)
  }

  function onPointerDown(event) {
    if (banners.length <= 1) return
    pauseAutoplay()
    const width = trackRef.current.getBoundingClientRect().width
    drag.current = { startX: event.clientX, pointerId: event.pointerId, width, captured: false }
    dragPxRef.current = 0
    setIsDragging(true)
  }

  function onPointerMove(event) {
    if (!drag.current) return
    const delta = event.clientX - drag.current.startX
    // Pointer capture is grabbed lazily, only once the gesture actually
    // moves past the jitter threshold — capturing on every pointerdown
    // (including a plain click) retargets the click away from whatever the
    // pointer landed on, which is what was silently swallowing clicks on the
    // slide's own CTA link.
    if (!drag.current.captured && Math.abs(delta) > 3) {
      trackRef.current.setPointerCapture(event.pointerId)
      drag.current.captured = true
      suppressClick.current = true
    }
    dragPxRef.current = delta
    if (!dragFrame.current) {
      dragFrame.current = requestAnimationFrame(() => {
        dragFrame.current = null
        setDragPx(dragPxRef.current)
      })
    }
  }

  function onPointerUp(event) {
    if (drag.current?.captured) trackRef.current?.releasePointerCapture(event.pointerId)
    if (drag.current) {
      // Positive delta = dragged right = reveal the previous slide.
      const fraction = dragPxRef.current / drag.current.width
      if (Math.abs(fraction) > COMMIT_THRESHOLD) goTo(fraction > 0 ? index - 1 : index + 1)
      // Otherwise dragPx resets to 0 below and the transition re-enables, animating a free snap-back.
    }
    drag.current = null
    dragPxRef.current = 0
    if (dragFrame.current) {
      cancelAnimationFrame(dragFrame.current)
      dragFrame.current = null
    }
    setIsDragging(false)
    setDragPx(0)
    scheduleResume()
  }

  function onClickCapture(event) {
    // A drag that ended on top of a link shouldn't trigger navigation.
    if (suppressClick.current) {
      event.preventDefault()
      suppressClick.current = false
    }
  }

  return (
    <section className="hero">
      <div
        className="hero-track"
        ref={trackRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onMouseEnter={pauseAutoplay}
        onMouseLeave={scheduleResume}
        onFocus={pauseAutoplay}
        onBlur={scheduleResume}
        onClickCapture={onClickCapture}
        style={{
          transform: `translateX(calc(-${index * 100}% + ${dragPx}px))`,
          transition: isDragging ? 'none' : 'transform 0.72s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {banners.map((banner, slide) => {
          const link = typeof banner.link === 'string' && banner.link.trim().startsWith('/') ? banner.link.trim() : '/'
          const buttonClassName = BUTTON_COLOR_CLASSES[banner.buttonColor] ?? BUTTON_COLOR_CLASSES.white

          return (
            <div className="hero-slide" data-position={banner.buttonPosition || 'left-middle'} key={banner._id}>
              <picture>
                <source media="(max-width: 700px)" srcSet={banner.imageUrlMobile || banner.imageUrl} />
                <img
                  src={banner.imageUrl}
                  alt=""
                  fetchPriority={slide === index ? 'high' : 'auto'}
                  decoding="async"
                  width="1600"
                  height="800"
                  draggable={false}
                />
              </picture>
              <div className="hero-inner">
                <div className="hero-copy">
                  <div className="hero-buttons">
                    <Link className={buttonClassName} to={link}>
                      {banner.buttonLabel}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {banners.length > 1 && (
        <div className="hero-dots" role="tablist" aria-label="Hero offers">
          {banners.map((b, i) => (
            <button
              key={b._id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show offer ${i + 1}: ${b.buttonLabel}`}
              className="hero-dot"
              data-active={i === index}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      )}
    </section>
  )
}
