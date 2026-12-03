import { useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../shared/EmptyState'
import ImageWithFallback from '../shared/ImageWithFallback'

// Mongo-backed categories only serialize `_id`; fall back across both so a
// seeded/demo category (plain `id`) and a live one (`_id`) both get a stable key.
const categoryKey = (category) => category.id ?? category._id

export default function CategoryGrid({ categories, limit = 5 }) {
  const [expanded, setExpanded] = useState(false)
  const list = expanded ? categories : categories.slice(0, limit)
  const hasMore = categories.length > limit

  return (
    <section className="wrap section" id="categories">
      <div className="category-head">
        <p className="category-eyebrow">Shop by</p>
        <h2>Category</h2>
      </div>
      {list.length === 0 ? (
        <EmptyState title="No categories" text="Categories will appear here when the catalogue is available." />
      ) : (
        <>
          <div className="category-grid">
            {list.map((category) => (
              <Link className="category" key={categoryKey(category)} to={`/shop?category=${category.slug}`}>
                <h3>{category.name}</h3>
                <ImageWithFallback src={category.imageUrl} alt="" width="480" height="560" />
              </Link>
            ))}
          </div>
          {hasMore && (
            <button type="button" className="text-link category-all" onClick={() => setExpanded((value) => !value)}>
              {expanded ? 'Show less' : 'Show all categories'}
            </button>
          )}
        </>
      )}
    </section>
  )
}
