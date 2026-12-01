import { useState } from 'react'
import { formatPrice, percentOff } from '../../lib/format'
import { isSoldOut } from '../../services/productService'
import SizeSelector from './SizeSelector'
import QuantityStepper from './QuantityStepper'
import SizeChartModal from './SizeChartModal'
import Button from '../shared/Button'
import { useCartStore } from '../../store/cartStore'
import { useToastStore } from '../../store/toastStore'

export default function ProductInfo({ product }) {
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
    <div>
      <h1 className="font-display uppercase text-4xl font-extrabold mb-2">{product.name}</h1>
      <p className="text-sm text-muted mb-4">{product.color} &middot; {product.category.replace('-', ' ')}</p>

      <div className="flex items-center gap-2 mb-6">
        <span className="text-xl font-bold">{formatPrice(product.price)}</span>
        {off > 0 && (
          <>
            <span className="text-muted line-through">{formatPrice(product.mrp)}</span>
            <span className="text-muted">{off}% off</span>
          </>
        )}
      </div>

      {soldOut ? (
        <p className="text-sm font-bold uppercase mb-6">Sold out</p>
      ) : (
        <div className="flex flex-col gap-4 mb-6">
          <SizeSelector stock={product.stock} value={size} onChange={(s) => { setSize(s); setError(null) }} />
          <button onClick={() => setChartOpen(true)} className="text-sm font-bold underline text-left">
            Size Chart
          </button>
          <QuantityStepper value={qty} min={1} max={size ? product.stock[size] : 99} onChange={setQty} />
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
      )}

      <Button variant="primary" disabled={soldOut} onClick={handleAddToCart}>
        {soldOut ? 'Sold Out' : 'Add to Cart'}
      </Button>

      <SizeChartModal open={chartOpen} onClose={() => setChartOpen(false)} />
    </div>
  )
}
