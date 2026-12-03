import { useRef } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../shared/EmptyState'
import ImageWithFallback from '../shared/ImageWithFallback'

// Mongo-backed categories only serialize `_id`; fall back across both so a
// seeded/demo category (plain `id`) and a live one (`_id`) both get a stable key.
const categoryKey = (category) => category.id ?? category._id

export default function CategoryGrid({ categories }) {
  const trackRef = useRef(null)
  const drag = useRef(null)

  function onPointerDown(event) {
    const el = trackRef.current
    if (!el) return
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
    drag.current = null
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
          {categories.map((category) => (
            <Link className="category" key={categoryKey(category)} to={`/shop?category=${category.slug}`} draggable={false}>
              <h3>{category.name}</h3>
              <ImageWithFallback src={category.imageUrl} alt="" width="480" height="560" />
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
