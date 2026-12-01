import ProductCard from './ProductCard'
import EmptyState from '../shared/EmptyState'

export default function ProductGrid({ products }) {
  if (products.length === 0) {
    return <EmptyState title="No products found" text="Try a different filter." />
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  )
}
