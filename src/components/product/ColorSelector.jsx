import { SWATCH_HEX } from '../../lib/swatches'

export default function ColorSelector({ colors, value, onChange }) {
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
              <i aria-hidden="true" style={{ background: c.hex ?? SWATCH_HEX[c.name] ?? '#ccc' }} />
            )}
            <span className="color-thumb-name">{c.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
