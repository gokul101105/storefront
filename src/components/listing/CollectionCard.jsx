import { Link } from 'react-router-dom'
import ImageWithFallback from '../shared/ImageWithFallback'

export default function CollectionCard({ collection }) {
  return (
    <Link to={`/collections/${collection.slug}`} className="collection-card">
      <ImageWithFallback src={collection.imageUrl} alt="" width="1200" height="500" />
      <h2>{collection.name}</h2>
    </Link>
  )
}
