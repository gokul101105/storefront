import { useState } from 'react'
import { readStorage, writeStorage } from '../../lib/storage'
import { getCategories } from '../../services/categoryService'

const MAX_SIZE = 5 * 1024 * 1024
const SIZES = ['S', 'M', 'L', 'XL']
const COLORS = ['Black', 'White', 'Cream', 'Olive', 'Grey']
const SIDES = [
  { key: 'front', label: 'Front design' },
  { key: 'back', label: 'Back design' },
]

const EMPTY_SIDE = { file: null, preview: null, error: null }

export default function CustomDesignForm() {
  const categories = getCategories()
  const [designs, setDesigns] = useState({ front: EMPTY_SIDE, back: EMPTY_SIDE })
  const [category, setCategory] = useState(categories[0]?.slug ?? '')
  const [size, setSize] = useState('M')
  const [color, setColor] = useState('Black')
  const [qty, setQty] = useState(1)
  const [placement, setPlacement] = useState('')
  const [submitError, setSubmitError] = useState(null)
  const [submitted, setSubmitted] = useState(false)

  function handleFile(side, e) {
    const selected = e.target.files[0]
    if (!selected) return

    if (!['image/png', 'image/jpeg'].includes(selected.type)) {
      setDesigns((d) => ({ ...d, [side]: { ...d[side], error: 'Upload a PNG or JPG file.' } }))
      return
    }
    if (selected.size > MAX_SIZE) {
      setDesigns((d) => ({ ...d, [side]: { ...d[side], error: 'The file must be under 5 MB.' } }))
      return
    }

    setDesigns((d) => ({
      ...d,
      [side]: { file: selected, preview: URL.createObjectURL(selected), error: null },
    }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!designs.front.file && !designs.back.file) {
      setSubmitError('Upload at least one design to continue.')
      return
    }
    setSubmitError(null)

    // Only the text fields and the file names are kept.
    const submissions = readStorage('dripp_custom_designs', [])
    writeStorage('dripp_custom_designs', [
      ...submissions,
      {
        frontFileName: designs.front.file?.name ?? null,
        backFileName: designs.back.file?.name ?? null,
        category,
        size,
        color,
        qty,
        placement,
      },
    ])
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="notice">
        <strong>Design received.</strong>
        <p>We will follow up with pricing and a production timeline.</p>
      </div>
    )
  }

  return (
    <div className="custom-grid">
      <div className="custom-previews">
        {SIDES.map(({ key, label }) => (
          <figure className="custom-preview" key={key}>
            <div className="design-preview">
              {designs[key].preview ? (
                <img src={designs[key].preview} alt={`Your uploaded ${label.toLowerCase()}`} />
              ) : (
                <span className="cart-image-placeholder">{label} preview appears here</span>
              )}
            </div>
            {designs[key].file && <figcaption className="custom-filename">{designs[key].file.name}</figcaption>}
          </figure>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        <fieldset className="custom-fields">
          <legend>Your design</legend>
          {SIDES.map(({ key, label }) => (
            <label key={key}>
              {label} (PNG or JPG, up to 5 MB)
              <input type="file" accept="image/png,image/jpeg" onChange={(e) => handleFile(key, e)} />
              {designs[key].error && <span className="field-error">{designs[key].error}</span>}
            </label>
          ))}
          {submitError && <span className="field-error">{submitError}</span>}
          <div className="form-grid">
            <label>
              Category
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Size
              <select value={size} onChange={(e) => setSize(e.target.value)}>
                {SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Colour
              <select value={color} onChange={(e) => setColor(e.target.value)}>
                {COLORS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Quantity
              <input
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
              />
            </label>
          </div>
          <label>
            Placement notes
            <textarea
              rows={3}
              value={placement}
              placeholder="e.g. place the design slightly right and slightly down from center"
              onChange={(e) => setPlacement(e.target.value)}
            />
          </label>
        </fieldset>
        <button className="button" type="submit">
          Submit design
        </button>
      </form>
    </div>
  )
}
