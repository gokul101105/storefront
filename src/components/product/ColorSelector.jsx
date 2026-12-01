export default function ColorSelector({ colors, value, onChange }) {
  if (colors.length <= 1) return null

  return (
    <div>
      <span className="field-label" id="color-label">
        Colour
      </span>
      <div className="swatches choices" role="group" aria-labelledby="color-label">
        {colors.map((c) => (
          <button
            key={c.name}
            type="button"
            aria-pressed={value === c.name}
            aria-label={c.name}
            title={c.name}
            onClick={() => onChange(c.name)}
          >
            <i aria-hidden="true" style={{ background: c.hex }} />
          </button>
        ))}
      </div>
    </div>
  )
}
