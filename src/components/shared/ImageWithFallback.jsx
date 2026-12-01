import { useState } from 'react'

const RATIOS = {
  square: 'aspect-square',
  near_square: 'aspect-[1/0.98]',
  '4/5': 'aspect-[4/5]',
  '4/3': 'aspect-[4/3]',
  '16/9': 'aspect-video',
  wide: 'aspect-[16/6]',
}

export default function ImageWithFallback({
  src,
  alt,
  ratio = 'square',
  objectPosition,
  className = '',
  imgClassName = '',
}) {
  const [failed, setFailed] = useState(false)

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-backdrop flex items-center justify-center text-muted text-xs ${RATIOS[ratio]} ${className}`}
      >
        Image unavailable
      </div>
    )
  }

  return (
    <div className={`bg-backdrop overflow-hidden ${RATIOS[ratio]} ${className}`}>
      <img
        src={src}
        alt={alt}
        onError={() => setFailed(true)}
        style={objectPosition ? { objectPosition } : undefined}
        className={`object-cover w-full h-full ${imgClassName}`}
      />
    </div>
  )
}
