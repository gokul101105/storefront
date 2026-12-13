import { Check } from 'lucide-react'
import { swatchColor } from '../../lib/swatches'

// variant="thumbs" (default) is the Product Detail Page's circular image
// swatches — untouched. variant="cards" is the compact rectangular layout
// used by the Custom Design Studio's colour step; it renders even for a
// single colour so the customer can see what they're ordering, and renders
// an empty-state message of its own when a category has none at all.
export default function ColorSelector({ colors, value, onChange, variant = 'thumbs' }) {
  if (variant === 'cards') {
    return <ColorCards colors={colors} value={value} onChange={onChange} />
  }

  if (colors.length <= 1) return null

  return (
    <div>
      <p className="field-label" id="color-label">
        Colour: <span className="color-name">{value}</span>
      </p>
      <div className="color-thumbs" role="group" aria-labelledby="color-label">
        {colors.map((c) => (
          <button
            key={c.name}
            type="button"
            className="color-thumb"
            aria-pressed={value === c.name}
            aria-label={c.name}
            title={c.name}
            onClick={() => onChange(c.name)}
          >
            {c.imageUrl ? (
              <img src={c.imageUrl} alt="" width="72" height="88" />
            ) : (
              <i aria-hidden="true" style={{ background: swatchColor(c) }} />
            )}
            <span className="color-thumb-name">{c.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function ColorCards({ colors, value, onChange }) {
  if (!colors.length) {
    return <p className="custom-option-empty">No colours available for this category.</p>
  }

  return (
    <div>
      <span className="field-label custom-field-label" id="color-cards-label">
        Colour
      </span>
      <div className="color-cards" role="group" aria-labelledby="color-cards-label">
        {colors.map((c) => {
          const selected = value === c.name
          // `available` only exists once the admin data model grows a
          // per-colour flag; everything the API returns today is selectable,
          // so this stays inert until that field is real (see swatches.js).
          const disabled = c.available === false
          return (
            <button
              key={c.name}
              type="button"
              className="color-card"
              aria-pressed={selected}
              disabled={disabled}
              title={disabled ? `${c.name} — currently unavailable` : c.name}
              onClick={() => onChange(c.name)}
            >
              <span className="color-card-swatch" aria-hidden="true" style={{ background: swatchColor(c) }} />
              <span className="color-card-name">{c.name}</span>
              {selected && !disabled && <Check className="color-card-check" size={14} aria-hidden="true" />}
              {disabled && <span className="color-card-unavailable">Unavailable</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
