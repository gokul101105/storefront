export default function QuantityStepper({ value, min = 1, max, onChange }) {
  return (
    <div className="flex items-center border border-border w-fit">
      <button
        aria-label="Decrease quantity"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className="w-9 h-9 disabled:opacity-30"
      >
        -
      </button>
      <span className="w-10 text-center text-sm">{value}</span>
      <button
        aria-label="Increase quantity"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className="w-9 h-9 disabled:opacity-30"
      >
        +
      </button>
    </div>
  )
}
