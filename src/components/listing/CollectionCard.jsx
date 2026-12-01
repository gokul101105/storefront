import { Link } from 'react-router-dom'
import ImageWithFallback from '../shared/ImageWithFallback'

export default function CollectionCard({ collection }) {
  return (
    <Link to={`/collections/${collection.slug}`} className="relative block">
      <ImageWithFallback src={collection.imageUrl} alt={collection.name} ratio="16/9" />
      <div className="absolute inset-0 bg-ink/30 flex items-center justify-center">
        <span className="text-white font-display italic uppercase text-2xl md:text-4xl font-extrabold text-center px-4">
          {collection.name}
        </span>
      </div>
    </Link>
  )
}
