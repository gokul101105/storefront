import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import ImageWithFallback from '../shared/ImageWithFallback'

export default function ImageGallery({ images, alt }) {
  const [active, setActive] = useState(0)
  const list = images.filter(Boolean)

  if (list.length === 0) {
    return <span className="cart-image-placeholder main-photo">Image unavailable</span>
  }

  function goTo(nextIndex) {
    setActive((nextIndex + list.length) % list.length)
  }

  return (
    <div>
      <div className="gallery-main">
        <ImageWithFallback
          src={list[active]}
          alt={alt}
          className="main-photo"
          loading="eager"
          width="800"
          height="600"
        />
        {list.length > 1 && (
          <>
            <button
              type="button"
              className="gallery-arrow gallery-arrow-prev"
              aria-label="Previous image"
              onClick={() => goTo(active - 1)}
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="gallery-arrow gallery-arrow-next"
              aria-label="Next image"
              onClick={() => goTo(active + 1)}
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </>
        )}
      </div>
      {list.length > 1 && (
        <div className="thumbs">
          {list.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-pressed={active === i}
              aria-label={`Show image ${i + 1}`}
              onClick={() => setActive(i)}
            >
              <ImageWithFallback src={src} alt="" width="130" height="100" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
