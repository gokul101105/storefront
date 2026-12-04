import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../listing/ProductCard'
import { getCollectionBySlug, getCollectionProducts } from '../../services/collectionService'

export default function CollectionShowcase({ slug = 'print-edit' }) {
  const collection = getCollectionBySlug(slug)
  const [products, setProducts] = useState(null)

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

  if (!collection || products === null || products.length === 0) return null

  return (
    <section className="wrap collection-showcase" aria-labelledby="collection-showcase-title">
      <div className="collection-showcase-head">
        <div>
          <h2 id="collection-showcase-title">{collection.name}</h2>
          <p>{collection.description}</p>
        </div>
        <Link className="text-link" to={`/collections/${slug}`}>
          View all
        </Link>
      </div>
      <div className="product-grid">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  )
}
