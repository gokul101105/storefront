import { Link } from 'react-router-dom'
import EmptyState from '../shared/EmptyState'
import ImageWithFallback from '../shared/ImageWithFallback'
import { useDragCarousel } from '../../lib/useDragCarousel'

// Mongo-backed categories only serialize `_id`; fall back across both so a
// seeded/demo category (plain `id`) and a live one (`_id`) both get a stable key.
const categoryKey = (category) => category.id ?? category._id

export default function CategoryGrid({ categories }) {
  const shouldCarousel = (categories?.length ?? 0) > 5
  const { trackRef, onPointerDown, onPointerMove, onPointerEnd, onClickCapture } = useDragCarousel(shouldCarousel ? categories.length : 0)

  return (
    <section className="wrap section" id="categories">
      <div className="category-head">
        <p className="category-eyebrow">Shop by</p>
        <h2>Category</h2>
      </div>
      {categories === null ? (
        <div className="category-grid" aria-hidden="true">
          {Array.from({ length: 5 }).map((_, i) => (
            <div className="category" key={i}>
              <div className="skeleton-block" style={{ width: '100%', aspectRatio: '480 / 560' }} />
            </div>
          ))}
        </div>
      ) : categories.length === 0 ? (
        <EmptyState title="No categories" text="Categories will appear here when the catalogue is available." />
      ) : (
        <div
          className="category-grid"
          ref={trackRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onPointerLeave={onPointerEnd}
          onClickCapture={onClickCapture}
        >
          {/* The list is rendered twice so the autoplay loop (see useDragCarousel)
              can always scroll forward into an identical duplicate instead of
              snapping backward. The duplicate is real markup (so its images are
              already loaded and ready the instant autoplay reaches it) but is
              hidden from screen readers and keyboard tabbing — it's the same 10
              categories, not 20. */}
          {(shouldCarousel ? [...categories, ...categories] : categories).map((category, i) => {
            const duplicate = shouldCarousel && i >= categories.length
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
