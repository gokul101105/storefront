import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Heart, Share2, Truck, ShieldCheck, RotateCcw } from 'lucide-react'
import { formatPrice, percentOff } from '../../lib/format'
import { isSoldOut } from '../../services/productService'
import SizeSelector from './SizeSelector'
import ColorSelector from './ColorSelector'
import QuantityStepper from './QuantityStepper'
import { useCartStore } from '../../store/cartStore'
import { useToastStore } from '../../store/toastStore'
import { useWishlistStore } from '../../store/wishlistStore'
import { useAuthStore } from '../../store/authStore'

export default function ProductInfo({ product, colors = [], colorName, onColorChange, onOpenSizeChart }) {
  const [size, setSize] = useState(null)
  const [qty, setQty] = useState(1)
  const [error, setError] = useState(null)
  const navigate = useNavigate()
  const location = useLocation()
  const addItem = useCartStore((s) => s.addItem)
  const showToast = useToastStore((s) => s.showToast)
  const wishlisted = useWishlistStore((s) => s.isWishlisted(product.id))
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist)
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn)
  const soldOut = isSoldOut(product)
  const off = percentOff(product.price, product.mrp)

  function validateAndAdd() {
    if (!size) {
      setError('Please select a size')
      return false
    }
    addItem(product.id, size, qty)
    return true
  }

  function handleAddToCart() {
    if (validateAndAdd()) showToast('Added to cart')
  }

  function handleBuyNow() {
    if (validateAndAdd()) navigate('/checkout')
  }

  async function handleShare() {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, url })
      } catch {
        // User cancelled the share sheet — not an error worth surfacing.
      }
      return
    }
    await navigator.clipboard.writeText(url)
    showToast('Link copied')
  }

  return (
    <div className="detail-copy">
      <div className="product-name-row">
        <div className="product-name">{product.name}</div>
        <div className="product-name-actions">
          <button
            type="button"
            className="icon-button"
            aria-pressed={wishlisted}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            onClick={() => {
              if (!isLoggedIn) {
                navigate('/login', { state: { from: location.pathname } })
                return
              }
              toggleWishlist(product.id)
            }}
          >
            <Heart size={19} aria-hidden="true" fill={wishlisted ? 'currentColor' : 'none'} />
          </button>
          <button type="button" className="icon-button" aria-label="Share this product" onClick={handleShare}>
            <Share2 size={19} aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className="detail-meta">
        {colorName ?? product.color} · {product.category.replace(/-/g, ' ')}
      </p>

      <div className="price">
        <strong>{formatPrice(product.price)}</strong>
        {off > 0 && (
          <>
            <del>{formatPrice(product.mrp)}</del>
            <span>{off}% off</span>
          </>
        )}
      </div>
      <p className="tax-note">Inclusive of all taxes</p>

      {soldOut ? (
        <p>
          <strong>Sold out.</strong> This piece is out of stock in every size.
        </p>
      ) : (
        <>
          <p>{product.description || 'Printed on heavyweight cotton and built for everyday wear.'}</p>
          <ColorSelector colors={colors} value={colorName} onChange={onColorChange} />
          <SizeSelector
            stock={product.stock}
            value={size}
            onChange={(s) => {
              setSize(s)
              setQty(1)
              setError(null)
            }}
          />
          <button type="button" className="text-link" onClick={onOpenSizeChart}>
            Size chart
          </button>
          <div className="buy-actions">
            <QuantityStepper
              value={qty}
              min={1}
              max={size ? product.stock[size] : 99}
              onChange={setQty}
              itemName={product.name}
            />
          </div>
          <div className="buy-actions buy-now-row">
            <button className="button" type="button" onClick={handleAddToCart}>
              Add to Cart
            </button>
            <button className="button secondary" type="button" onClick={handleBuyNow}>
              Buy Now
            </button>
          </div>
          {error && <span className="field-error">{error}</span>}
        </>
      )}

      {soldOut && (
        <div className="buy-actions">
          <Link className="button secondary" to="/shop">
            Browse in-stock pieces
          </Link>
        </div>
      )}

      <ul className="trust-row">
        <li>
          <Truck size={17} aria-hidden="true" /> Free delivery over ₹999
        </li>
        <li>
          <ShieldCheck size={17} aria-hidden="true" /> Secure checkout
        </li>
        <li>
          <RotateCcw size={17} aria-hidden="true" /> 7-day returns
        </li>
      </ul>
    </div>
  )
}
