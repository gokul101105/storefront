import { useState } from 'react'
import ImageWithFallback from '../shared/ImageWithFallback'

export default function ImageGallery({ images, alt }) {
  const [active, setActive] = useState(0)
  const list = images.filter(Boolean)

  if (list.length === 0) {
    return <span className="cart-image-placeholder main-photo">Image unavailable</span>
  }

  return (
    <div>
      <ImageWithFallback
        src={list[active]}
        alt={alt}
        className="main-photo"
        loading="eager"
        width="800"
        height="600"
      />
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
