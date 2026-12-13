// Like components/product/SizeSelector, but driven by whatever size labels
// the admin configured for this category (admin/src CustomizationManager)
// instead of a hardcoded S/M/L/XL list — an "extra" size the admin typed in
// needs a real button here, not just a disabled slot in the fixed set.
// Own class names (not the shared .choices used by the Product Detail Page's
// SizeSelector) so this can be sized/spaced to this page's spec without
// touching PDP sizing.
export default function CustomSizeSelector({ sizes, value, onChange }) {
  if (!sizes.length) {
    return <p className="custom-option-empty">No sizes available for the selected colour.</p>
  }

  return (
    <div>
      <span className="field-label custom-field-label" id="custom-size-label">
        Size
      </span>
      <div className="custom-size-buttons" role="group" aria-labelledby="custom-size-label">
        {sizes.map((size) => (
          <button
            key={size}
            type="button"
            className="custom-size-button"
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
