import { Minus, Plus } from 'lucide-react'

export default function QuantityStepper({ value, min = 1, max = 99, onChange, itemName }) {
  const suffix = itemName ? ` for ${itemName}` : ''

  return (
    <div className="quantity">
      <button
        type="button"
        aria-label={`Decrease quantity${suffix}`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={15} aria-hidden="true" />
      </button>
      <span aria-live="polite">{value}</span>
      <button
        type="button"
        aria-label={`Increase quantity${suffix}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={15} aria-hidden="true" />
      </button>
    </div>
  )
}
