import { Link } from 'react-router-dom'
import ImageWithFallback from '../components/shared/ImageWithFallback'
import { getCategories } from '../services/categoryService'

export default function Categories() {
  const categories = getCategories()

  return (
    <div className="content-width px-4 py-10">
      <h1 className="font-display uppercase text-4xl font-extrabold mb-8">All Categories</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {categories.map((c) => (
          <Link key={c.id} to={`/shop?category=${c.slug}`} className="relative block">
            <ImageWithFallback src={c.imageUrl} alt={c.name} ratio="4/5" />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/90 to-transparent" />
            <span className="absolute bottom-4 left-4 text-white font-display italic uppercase text-xl font-extrabold">
              {c.name}
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
