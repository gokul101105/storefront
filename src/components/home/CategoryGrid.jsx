import { Link } from 'react-router-dom'
import SectionHeader from '../shared/SectionHeader'
import EmptyState from '../shared/EmptyState'
import ImageWithFallback from '../shared/ImageWithFallback'

export default function CategoryGrid({ categories, limit = 4 }) {
  const list = categories.slice(0, limit)

  return (
    <section className="wrap section" id="categories">
      <SectionHeader title="Shop by category" linkText="View all categories" linkTo="/categories" />
      {list.length === 0 ? (
        <EmptyState title="No categories" text="Categories will appear here when the catalogue is available." />
      ) : (
        <div className="category-grid">
          {list.map((category) => (
            <Link className="category" key={category.id} to={`/shop?category=${category.slug}`}>
              <ImageWithFallback src={category.imageUrl} alt="" width="480" height="560" />
              <h3>{category.name}</h3>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
