const SIZES = ['S', 'M', 'L', 'XL']

export default function SizeSelector({ stock, value, onChange }) {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-[2px] mb-2">Size</p>
      <div className="flex gap-2">
        {SIZES.map((size) => {
          const disabled = (stock[size] ?? 0) === 0
          return (
            <button
              key={size}
              disabled={disabled}
              onClick={() => onChange(size)}
              className={`w-11 h-11 text-sm border border-border disabled:opacity-30 disabled:line-through ${
                value === size ? 'bg-ink text-white border-ink' : ''
              }`}
            >
              {size}
            </button>
          )
        })}
      </div>
    </div>
  )
}
