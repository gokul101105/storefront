// Like components/product/SizeSelector, but driven by whatever size labels
// the admin configured for this category (admin/src CustomizationManager)
// instead of a hardcoded S/M/L/XL list — an "extra" size the admin typed in
// needs a real button here, not just a disabled slot in the fixed set.
export default function CustomSizeSelector({ sizes, value, onChange }) {
  if (!sizes.length) return null

  return (
    <div>
      <span className="field-label" id="custom-size-label">
        Size
      </span>
      <div className="choices" role="group" aria-labelledby="custom-size-label">
        {sizes.map((size) => (
          <button
            key={size}
            type="button"
            aria-pressed={value === size}
            onClick={() => onChange(size)}
          >
            {size}
          </button>
        ))}
      </div>
    </div>
  )
}
