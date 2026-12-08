import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { getProducts } from '../services/productService'
import { useWishlistStore } from '../store/wishlistStore'
import ProductGrid from '../components/listing/ProductGrid'
import EmptyState from '../components/shared/EmptyState'

export default function Wishlist() {
  const productIds = useWishlistStore((s) => s.productIds)
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist)
  // undefined = not fetched yet.
  const [products, setProducts] = useState(undefined)

  useEffect(() => {
    let current = true
    getProducts()
      .then((rows) => {
        if (current) setProducts(rows)
      })
      .catch(() => {
        if (current) setProducts([])
      })
    return () => {
      current = false
    }
  }, [])

  if (products === undefined) return null

  const items = products.filter((p) => productIds.includes(p.id))

  return (
    <div className="wrap inner">
      <p className="crumb">
        <Link to="/">Home</Link> / Wishlist
      </p>
      <h1 className="account-heading">Your wishlist</h1>
      <p className="account-subtitle">
        {items.length === 0 ? 'Products you save will appear here.' : `${items.length} saved item${items.length === 1 ? '' : 's'}.`}
      </p>

      {items.length === 0 ? (
        <EmptyState
          icon={<Heart size={24} aria-hidden="true" />}
          title="Your wishlist is empty"
          text="Tap the heart on any product to save it here."
          action={
            <Link className="button" to="/shop">
              Start shopping
            </Link>
          }
        />
      ) : (
        <ProductGrid products={items} onRemoveWishlist={toggleWishlist} />
      )}
    </div>
  )
}
