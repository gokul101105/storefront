import { Link } from 'react-router-dom'
import ImageWithFallback from '../components/shared/ImageWithFallback'
import EmptyState from '../components/shared/EmptyState'
import { getCategories } from '../services/categoryService'

export default function Categories() {
  const categories = getCategories()

  return (
    <div className="wrap inner">
      <p className="crumb">
        <Link to="/">Home</Link> / Categories
      </p>
      <h1>All categories</h1>
      {categories.length === 0 ? (
        <EmptyState title="No categories" text="Categories will appear here when the catalogue is available." />
      ) : (
        <div className="category-grid" style={{ marginTop: '26px' }}>
          {categories.map((c) => (
            <Link className="category" key={c.id} to={`/shop?category=${c.slug}`}>
              <ImageWithFallback src={c.imageUrl} alt="" width="480" height="560" />
              <h3>{c.name}</h3>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
