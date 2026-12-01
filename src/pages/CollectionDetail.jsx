import { useParams } from 'react-router-dom'
import ImageWithFallback from '../components/shared/ImageWithFallback'
import ProductGrid from '../components/listing/ProductGrid'
import EmptyState from '../components/shared/EmptyState'
import { getCollectionBySlug, getCollectionProducts } from '../services/collectionService'

export default function CollectionDetail() {
  const { slug } = useParams()
  const collection = getCollectionBySlug(slug)

  if (!collection) {
    return <EmptyState title="Collection not found" />
  }

  const products = getCollectionProducts(slug)

  return (
    <div>
      <div className="relative">
        <ImageWithFallback src={collection.imageUrl} alt={collection.name} ratio="wide" />
        <div className="absolute inset-0 bg-ink/40 flex items-center">
          <div className="content-width px-4">
            <h1 className="font-display italic uppercase text-5xl md:text-7xl font-extrabold text-white">
              {collection.name}
            </h1>
          </div>
        </div>
      </div>
      <div className="content-width px-4 py-10">
        <ProductGrid products={products} />
      </div>
    </div>
  )
}
