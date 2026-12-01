import { useState } from 'react'
import { readStorage, writeStorage } from '../../lib/storage'

const MAX_SIZE = 5 * 1024 * 1024
const SIZES = ['S', 'M', 'L', 'XL']
const COLORS = ['Black', 'White', 'Cream', 'Olive', 'Grey']

export default function CustomDesignForm() {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [size, setSize] = useState('M')
  const [color, setColor] = useState('Black')
  const [qty, setQty] = useState(1)
  const [error, setError] = useState(null)
  const [submitted, setSubmitted] = useState(false)

  function handleFile(e) {
    const selected = e.target.files[0]
    if (!selected) return
    if (!['image/png', 'image/jpeg'].includes(selected.type)) {
      setError('Upload a PNG or JPG file.')
      return
    }
    if (selected.size > MAX_SIZE) {
      setError('The file must be under 5 MB.')
      return
    }
    setError(null)
    setFile(selected)
    setPreview(URL.createObjectURL(selected))
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!file) {
      setError('Upload your design to continue.')
      return
    }
    // Only the text fields and the file name are kept.
    const submissions = readStorage('dripp_custom_designs', [])
    writeStorage('dripp_custom_designs', [...submissions, { fileName: file.name, size, color, qty }])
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
      <figure className="custom-preview">
        <div className="design-preview">
          {preview ? (
            <img src={preview} alt="Your uploaded design" />
          ) : (
            <span className="cart-image-placeholder">Your design preview appears here</span>
          )}
        </div>
        {file && <figcaption className="custom-filename">{file.name}</figcaption>}
      </figure>

      <form onSubmit={handleSubmit}>
        <fieldset className="custom-fields">
          <legend>Your design</legend>
          <label>
            Artwork (PNG or JPG, up to 5 MB)
            <input type="file" accept="image/png,image/jpeg" onChange={handleFile} />
          </label>
          {error && <span className="field-error">{error}</span>}
          <div className="form-grid">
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
        </fieldset>
        <button className="button" type="submit">
          Submit design
        </button>
      </form>
    </div>
  )
}
