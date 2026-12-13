import ProductCard from './ProductCard'
import EmptyState from '../shared/EmptyState'

export default function ProductGrid({ products, filtered = false, onRemoveWishlist, loading = false }) {
  if (loading) {
    return (
      <div className="product-grid" aria-hidden="true">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton-block" style={{ aspectRatio: '480 / 600' }} />
        ))}
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <EmptyState
        title={filtered ? 'No matching products' : 'No products available'}
        text={
          filtered
            ? 'Try a different search or clear your filters.'
            : 'Products will appear here when the catalogue is available.'
        }
      />
    )
  }

  return (
    <div className="product-grid">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} onRemoveWishlist={onRemoveWishlist} />
      ))}
    </div>
  )
}
