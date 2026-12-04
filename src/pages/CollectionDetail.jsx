import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ImageWithFallback from '../components/shared/ImageWithFallback'
import ProductGrid from '../components/listing/ProductGrid'
import EmptyState from '../components/shared/EmptyState'
import { getCollectionBySlug, getCollectionProducts } from '../services/collectionService'

export default function CollectionDetail() {
  const { slug } = useParams()
  const collection = getCollectionBySlug(slug)
  const [products, setProducts] = useState([])

  useEffect(() => {
    let current = true
    getCollectionProducts(slug)
      .then((rows) => {
        if (current) setProducts(rows)
      })
      .catch(() => {
        if (current) setProducts([])
      })
    return () => {
      current = false
    }
  }, [slug])

  if (!collection) {
    return (
      <div className="wrap inner">
        <EmptyState
          title="Collection not found"
          text="This collection is no longer available."
          action={
            <Link className="button" to="/collections">
              View all collections
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <>
      <section className="collection-hero">
        <ImageWithFallback src={collection.imageUrl} alt="" loading="eager" width="1200" height="500" />
        <div className="wrap">
          <h1>{collection.name}</h1>
          <p>{collection.description}</p>
        </div>
      </section>
      <div className="wrap section" style={{ paddingBottom: '56px' }}>
        <ProductGrid products={products} />
      </div>
    </>
  )
}
