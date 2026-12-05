import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatPrice, percentOff } from '../../lib/format'
import { isSoldOut } from '../../services/productService'
import SizeSelector from './SizeSelector'
import ColorSelector from './ColorSelector'
import QuantityStepper from './QuantityStepper'
import SizeChartModal from './SizeChartModal'
import { useCartStore } from '../../store/cartStore'
import { useToastStore } from '../../store/toastStore'

export default function ProductInfo({ product, colors = [], colorName, onColorChange }) {
  const [size, setSize] = useState(null)
  const [qty, setQty] = useState(1)
  const [chartOpen, setChartOpen] = useState(false)
  const [error, setError] = useState(null)
  const addItem = useCartStore((s) => s.addItem)
  const showToast = useToastStore((s) => s.showToast)
  const soldOut = isSoldOut(product)
  const off = percentOff(product.price, product.mrp)

  function handleAddToCart() {
    if (!size) {
      setError('Please select a size')
      return
    }
    addItem(product.id, size, qty)
    showToast('Added to cart')
  }

  return (
    <div className="detail-copy">
      <div className="product-name">{product.name}</div>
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

      {soldOut ? (
        <p>
          <strong>Sold out.</strong> This piece is out of stock in every size.
        </p>
      ) : (
        <>
          <p>Printed on heavyweight cotton and built for everyday wear.</p>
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
          <button type="button" className="text-link" onClick={() => setChartOpen(true)}>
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
            <button className="button" type="button" onClick={handleAddToCart}>
              Add to Cart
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

      <details>
        <summary>Delivery and returns</summary>
        <p>Free delivery on orders over ₹999 after discount. Easy returns within 7 days of delivery.</p>
      </details>

      <SizeChartModal open={chartOpen} onClose={() => setChartOpen(false)} />
    </div>
  )
}
