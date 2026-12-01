import { Link } from 'react-router-dom'
import SectionHeader from '../shared/SectionHeader'
import ImageWithFallback from '../shared/ImageWithFallback'
import EmptyState from '../shared/EmptyState'

export default function CategoryGrid({ categories, limit = 4 }) {
  const list = categories.slice(0, limit)

  return (
    <section className="content-width px-4 py-16">
      <SectionHeader title="Shop by Category" linkText="View all categories" linkTo="/categories" />
      {list.length === 0 ? (
        <EmptyState title="No categories" text="Check back soon." />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {list.map((category) => (
            <Link key={category.id} to={`/shop?category=${category.slug}`} className="relative block group">
              <ImageWithFallback
                src={category.imageUrl}
                alt=""
                ratio="near_square"
                imgClassName="transition-transform duration-[0.35s] group-hover:scale-[1.025]"
              />
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/90 to-transparent" />
              <span className="absolute bottom-4 left-4 text-white font-display italic uppercase text-xl font-extrabold">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
