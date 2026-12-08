import ProductCard from './ProductCard'
import EmptyState from '../shared/EmptyState'

export default function ProductGrid({ products, filtered = false, onRemoveWishlist }) {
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
