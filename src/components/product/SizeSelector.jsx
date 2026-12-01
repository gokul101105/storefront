const SIZES = ['S', 'M', 'L', 'XL']

export default function SizeSelector({ stock, value, onChange }) {
  return (
    <div>
      <span className="field-label" id="size-label">
        Size
      </span>
      <div className="choices" role="group" aria-labelledby="size-label">
        {SIZES.map((size) => {
          const unavailable = (stock[size] ?? 0) === 0
          return (
            <button
              key={size}
              type="button"
              disabled={unavailable}
              className={unavailable ? 'unavailable' : undefined}
              aria-pressed={value === size}
              aria-label={unavailable ? `${size}, out of stock` : size}
              onClick={() => onChange(size)}
            >
              {size}
            </button>
          )
        })}
      </div>
    </div>
  )
}
