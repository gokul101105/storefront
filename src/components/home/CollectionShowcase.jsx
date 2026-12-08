import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../listing/ProductCard'
import { getCollectionBySlug, getCollectionProducts } from '../../services/collectionService'

export default function CollectionShowcase({ slug = 'print-edit' }) {
  const [collection, setCollection] = useState(undefined)
  const [products, setProducts] = useState(null)

  useEffect(() => {
    let current = true
    getCollectionBySlug(slug)
      .then((result) => {
        if (current) setCollection(result)
      })
      .catch(() => {
        if (current) setCollection(null)
      })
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

  const headingId = `collection-showcase-${slug}`

  return (
    <section className="wrap collection-showcase" aria-labelledby={headingId}>
      <div className="collection-showcase-head">
        <div>
          <h2 id={headingId}>{collection.name}</h2>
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
