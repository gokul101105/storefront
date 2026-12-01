import { useState } from 'react'
import ImageWithFallback from '../shared/ImageWithFallback'

export default function ImageGallery({ images, alt }) {
  const [active, setActive] = useState(0)
  const list = images.length ? images : ['']

  return (
    <div>
      <ImageWithFallback src={list[active]} alt={alt} ratio="4/3" />
      {list.length > 1 && (
        <div className="flex gap-2 mt-3">
          {list.map((src, i) => (
            <button key={i} onClick={() => setActive(i)} className={`w-[65px] max-md:w-[52px] border ${active === i ? 'border-ink' : 'border-border'}`}>
              <ImageWithFallback src={src} alt={`${alt} ${i + 1}`} ratio="4/3" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
