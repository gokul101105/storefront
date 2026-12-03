import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import ProductCard from '../listing/ProductCard'
import { getCollectionBySlug, getCollectionProducts } from '../../services/collectionService'

export default function CollectionShowcase({ slug = 'print-edit' }) {
  const collection = getCollectionBySlug(slug)
  const products = getCollectionProducts(slug)
  const trackRef = useRef(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  function updateEdges() {
    const el = trackRef.current
    if (!el) return
    setAtStart(el.scrollLeft <= 1)
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 1)
  }

  useEffect(() => {
    updateEdges()
    window.addEventListener('resize', updateEdges)
    return () => window.removeEventListener('resize', updateEdges)
  }, [products.length])

  if (!collection || products.length === 0) return null

  function scrollByCards(direction) {
    const el = trackRef.current
    if (!el) return
    const card = el.querySelector('.product-card')
    const step = card ? card.getBoundingClientRect().width + 20 : el.clientWidth * 0.8
    el.scrollBy({ left: direction * step, behavior: 'smooth' })
  }

  return (
    <section className="wrap collection-showcase" aria-labelledby="collection-showcase-title">
      <div className="collection-showcase-head">
        <div>
          <h2 id="collection-showcase-title">{collection.name}</h2>
          <p>{collection.description}</p>
          <Link className="text-link" to={`/collections/${slug}`}>
            View all
          </Link>
        </div>
        <div className="collection-showcase-arrows">
          <button
            type="button"
            className="collection-showcase-arrow"
            aria-label="Previous products"
            disabled={atStart}
            onClick={() => scrollByCards(-1)}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="collection-showcase-arrow"
            aria-label="Next products"
            disabled={atEnd}
            onClick={() => scrollByCards(1)}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div
        className="collection-carousel-track"
        ref={trackRef}
        onScroll={updateEdges}
        tabIndex={0}
        role="group"
        aria-label={`${collection.name} products`}
      >
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  )
}
