import { Link } from 'react-router-dom'
import EmptyState from '../shared/EmptyState'
import ImageWithFallback from '../shared/ImageWithFallback'

export default function CategoryGrid({ categories, limit = 5 }) {
  const list = categories.slice(0, limit)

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
              <Link className="category" key={category.id} to={`/shop?category=${category.slug}`}>
                <h3>{category.name}</h3>
                <ImageWithFallback src={category.imageUrl} alt="" width="480" height="560" />
              </Link>
            ))}
          </div>
          <Link className="text-link category-all" to="/categories">
            Shop All
          </Link>
        </>
      )}
    </section>
  )
}
