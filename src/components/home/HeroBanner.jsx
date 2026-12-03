import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Eyebrow from '../shared/Eyebrow'

const AUTOPLAY_MS = 6000

// Mongo-backed banners only serialize `_id` (the `id` virtual isn't included
// in the API's JSON output); static/demo banner data uses a plain `id`
// string. Fall back across both so every banner keeps one stable, unique key
// regardless of which source it came from.
const bannerKey = (banner) => banner.id ?? banner._id

export default function HeroBanner({ banners }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (banners.length <= 1) return
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % banners.length)
    }, AUTOPLAY_MS)
    return () => clearInterval(timer)
  }, [banners.length])

  if (banners.length === 0) return null

  function goTo(nextIndex) {
    setIndex((nextIndex + banners.length) % banners.length)
  }

  return (
    <section className="hero">
      <div className="hero-track" style={{ transform: `translateX(-${index * 100}%)` }}>
        {banners.map((banner) => {
          const link = typeof banner.link === 'string' && banner.link.trim().startsWith('/') ? banner.link.trim() : '/'
          // The display title breaks before its last word, as in the design.
          const words = banner.title.split(' ')
          const lastWord = words.length > 1 ? words[words.length - 1] : ''
          const firstLine = words.length > 1 ? words.slice(0, -1).join(' ') : banner.title

          return (
            <div className="hero-slide" key={bannerKey(banner)}>
              <picture>
                {banner.imageUrlMobile && <source media="(max-width:650px)" srcSet={banner.imageUrlMobile} />}
                <img
                  src={banner.imageUrl}
                  alt={banner.title}
                  fetchPriority={banner.id === banners[index].id ? 'high' : 'auto'}
                  decoding="async"
                  width="1600"
                  height="800"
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
        <>
          <button
            type="button"
            className="hero-arrow hero-arrow-prev"
            aria-label="Previous offer"
            onClick={() => goTo(index - 1)}
          >
            <ChevronLeft size={22} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="hero-arrow hero-arrow-next"
            aria-label="Next offer"
            onClick={() => goTo(index + 1)}
          >
            <ChevronRight size={22} aria-hidden="true" />
          </button>

          <div className="hero-dots" role="tablist" aria-label="Hero offers">
            {banners.map((b, i) => (
              <button
                key={bannerKey(b)}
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
        </>
      )}
    </section>
  )
}
