import { useState } from 'react'

// Every image comes from a URL field in JSON; a failed load falls back to a
// neutral placeholder so a broken path never leaves an empty hole in the grid.
export default function ImageWithFallback({
  src,
  alt,
  className = '',
  objectPosition,
  loading = 'lazy',
  width,
  height,
  draggable,
  onContextMenu,
}) {
  const [failed, setFailed] = useState(false)

  if (failed || !src) {
    return (
      <span className={`cart-image-placeholder ${className}`.trim()} role="img" aria-label={alt}>
        Image unavailable
      </span>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding="async"
      draggable={draggable}
      onContextMenu={onContextMenu}
      onError={() => setFailed(true)}
      style={objectPosition ? { objectPosition } : undefined}
      className={className}
    />
  )
}
