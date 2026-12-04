import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Eyebrow from '../shared/Eyebrow'

const AUTOPLAY_MS = 6000
const RESUME_DELAY_MS = 4000
const COMMIT_THRESHOLD = 0.25 // fraction of slide width needed to commit to the next/prev slide

export default function HeroBanner({ banners }) {
  const [index, setIndex] = useState(0)
  const [dragPx, setDragPx] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const drag = useRef(null)
  const trackRef = useRef(null)
  const autoplayTimer = useRef(null)
  const resumeTimer = useRef(null)

  function startAutoplay() {
    clearInterval(autoplayTimer.current)
    if (banners.length <= 1) return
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
    return pauseAutoplay
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [banners.length])

  if (banners.length === 0) return null

  function goTo(nextIndex) {
    setIndex((nextIndex + banners.length) % banners.length)
  }

  function onPointerDown(event) {
    if (banners.length <= 1) return
    pauseAutoplay()
    const width = trackRef.current.getBoundingClientRect().width
    drag.current = { startX: event.clientX, pointerId: event.pointerId, moved: false, width }
    setIsDragging(true)
    trackRef.current.setPointerCapture(event.pointerId)
  }

  function onPointerMove(event) {
    if (!drag.current) return
    const delta = event.clientX - drag.current.startX
    if (Math.abs(delta) > 3) drag.current.moved = true
    setDragPx(delta)
  }

  function onPointerUp(event) {
    trackRef.current?.releasePointerCapture(event.pointerId)
    if (drag.current) {
      // Positive delta = dragged right = reveal the previous slide.
      const fraction = dragPx / drag.current.width
      if (Math.abs(fraction) > COMMIT_THRESHOLD) goTo(fraction > 0 ? index - 1 : index + 1)
      // Otherwise dragPx resets to 0 below and the transition re-enables, animating a free snap-back.
    }
    drag.current = null
    setIsDragging(false)
    setDragPx(0)
    scheduleResume()
  }

  function onClickCapture(event) {
    // A drag that ended on top of a link shouldn't trigger navigation.
    if (drag.current?.moved) event.preventDefault()
  }

  return (
    <section className="hero">
      <div
        className="hero-track"
        ref={trackRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        onClickCapture={onClickCapture}
        style={{
          transform: `translateX(calc(-${index * 100}% + ${dragPx}px))`,
          transition: isDragging ? 'none' : undefined,
        }}
      >
        {banners.map((banner, slide) => {
          const link = typeof banner.link === 'string' && banner.link.trim().startsWith('/') ? banner.link.trim() : '/'
          // The display title breaks before its last word, as in the design.
          const words = banner.title.split(' ')
          const lastWord = words.length > 1 ? words[words.length - 1] : ''
          const firstLine = words.length > 1 ? words.slice(0, -1).join(' ') : banner.title

          return (
            <div className="hero-slide" key={banner._id}>
              <picture>
                {banner.imageUrlMobile && <source media="(max-width:650px)" srcSet={banner.imageUrlMobile} />}
                <img
                  src={banner.imageUrl}
                  alt={banner.title}
                  fetchPriority={slide === index ? 'high' : 'auto'}
                  decoding="async"
                  width="1600"
                  height="800"
                  draggable={false}
                />
              </picture>
              <div className="hero-inner">
                <div className="hero-copy">
                  <Eyebrow text={banner.eyebrow} />
                  <h1>
                    {firstLine}
                    <br />
                    <em>{lastWord}</em>
                  </h1>
                  <p>{banner.text}</p>
                  <div className="hero-buttons">
                    <Link className="button white" to={link}>
                      Shop Now
                    </Link>
                    <Link className="button outline-light" to="/collections">
                      Explore Collection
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
              aria-label={`Show offer ${i + 1}: ${b.title}`}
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
