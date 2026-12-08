import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { getCategories } from '../../services/categoryService'
import { submitCustomDesign } from '../../services/customDesignService'
import { MAX_SIDES, validateArtworkFile } from '../../lib/artworkUpload'
import GarmentPreviewStudio from '../custom/GarmentPreviewStudio'
import GarmentCategoryCards from '../custom/GarmentCategoryCards'
import ColorSelector from '../product/ColorSelector'
import SizeSelector from '../product/SizeSelector'
import QuantityStepper from '../product/QuantityStepper'
import ArtworkSideCard from '../custom/ArtworkSideCard'
import AddSideControl from '../custom/AddSideControl'
import ArtworkGuidelines from '../custom/ArtworkGuidelines'
import CustomizationSummary from '../custom/CustomizationSummary'

const SIZES = ['S', 'M', 'L', 'XL']
const ALL_SIZES_AVAILABLE = Object.fromEntries(SIZES.map((s) => [s, 1]))
const COLORS = ['Black', 'White', 'Cream', 'Olive', 'Grey']
const COLOR_OPTIONS = COLORS.map((name) => ({ name }))

const INITIAL_SIDES = [
  { key: 'front', label: 'Front', custom: false, files: [] },
  { key: 'back', label: 'Back', custom: false, files: [] },
]

let nextSideId = 1

export default function CustomDesignForm() {
  const categories = getCategories()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [sides, setSides] = useState(INITIAL_SIDES)
  const [category, setCategory] = useState(categories[0]?.slug ?? '')
  const [size, setSize] = useState('M')
  const [color, setColor] = useState('Black')
  const [qty, setQty] = useState(1)
  const [placement, setPlacement] = useState('')
  const [submitError, setSubmitError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  function addFiles(sideKey, files) {
    const entries = files.map((file) => {
      const error = validateArtworkFile(file)
      return {
        id: `${sideKey}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        preview: error ? null : URL.createObjectURL(file),
        error,
      }
    })
    setSides((list) =>
      list.map((s) => (s.key === sideKey ? { ...s, files: [...s.files, ...entries] } : s)),
    )
  }

  function removeFile(sideKey, fileId) {
    setSides((list) =>
      list.map((s) => {
        if (s.key !== sideKey) return s
        const removed = s.files.find((f) => f.id === fileId)
        if (removed?.preview) URL.revokeObjectURL(removed.preview)
        return { ...s, files: s.files.filter((f) => f.id !== fileId) }
      }),
    )
  }

  function addSide(label) {
    const key = `side-${nextSideId++}`
    setSides((list) => [...list, { key, label: label || 'Additional Side', custom: true, files: [] }])
  }

  function removeSide(sideKey) {
    setSides((list) => {
      const target = list.find((s) => s.key === sideKey)
      target?.files.forEach((f) => f.preview && URL.revokeObjectURL(f.preview))
      return list.filter((s) => s.key !== sideKey)
    })
  }

  function relabelSide(sideKey, label) {
    setSides((list) => list.map((s) => (s.key === sideKey ? { ...s, label } : s)))
  }

  function handleSubmit(e) {
    e.preventDefault()
    const totalFiles = sides.reduce((sum, s) => sum + s.files.length, 0)
    if (!name || !phone) {
      setSubmitError('Enter your name and phone number.')
      return
    }
    if (!totalFiles) {
      setSubmitError('Upload at least one design to continue.')
      return
    }
    setSubmitError(null)
    setSubmitting(true)

    const formData = new FormData()
    formData.append('name', name)
    formData.append('phone', phone)
    formData.append('category', category)
    formData.append('size', size)
    formData.append('color', color)
    formData.append('qty', qty)
    formData.append('placement', placement)
    formData.append('sidesMeta', JSON.stringify(sides.map((s) => ({ key: s.key, label: s.label }))))
    sides.forEach((s) => {
      s.files.forEach((f) => formData.append(`design_${s.key}`, f.file))
    })

    submitCustomDesign(formData)
      .then(() => setSubmitted(true))
      .catch((err) => setSubmitError(err.message))
      .finally(() => setSubmitting(false))
  }

  if (submitted) {
    return (
      <div className="notice">
        <strong>Design received.</strong>
        <p>We will follow up with pricing and a production timeline.</p>
      </div>
    )
  }

  const selectedCategory = categories.find((c) => c.slug === category)

  return (
    <div className="custom-studio">
      <div className="custom-studio-preview">
        <GarmentPreviewStudio sides={sides} category={selectedCategory?.name} color={color} />
      </div>

      <form className="custom-studio-fields" onSubmit={handleSubmit}>
        <section className="custom-section">
          <header className="custom-section-head">
            <span className="custom-section-number">01</span>
            <h2>Choose Your Garment</h2>
          </header>
          <GarmentCategoryCards categories={categories} value={category} onChange={setCategory} />
        </section>

        <section className="custom-section">
          <header className="custom-section-head">
            <span className="custom-section-number">02</span>
            <h2>Select Colour &amp; Size</h2>
          </header>
          <div className="custom-field-row">
            <ColorSelector colors={COLOR_OPTIONS} value={color} onChange={setColor} />
            <SizeSelector stock={ALL_SIZES_AVAILABLE} value={size} onChange={setSize} />
          </div>
        </section>

        <section className="custom-section">
          <header className="custom-section-head">
            <span className="custom-section-number">03</span>
            <h2>Upload Your Artwork</h2>
          </header>
          <div className="artwork-sides">
            {sides.map((s) => (
              <ArtworkSideCard
                key={s.key}
                side={s}
                hint="PNG or JPG, up to 5 MB each"
                onAddFiles={(files) => addFiles(s.key, files)}
                onRemoveFile={(fileId) => removeFile(s.key, fileId)}
                onRemoveSide={() => removeSide(s.key)}
                onRelabel={(label) => relabelSide(s.key, label)}
              />
            ))}
          </div>
          <AddSideControl onAdd={addSide} disabled={sides.length >= MAX_SIDES} />
          <ArtworkGuidelines />
        </section>

        <section className="custom-section">
          <header className="custom-section-head">
            <span className="custom-section-number">04</span>
            <h2>Personalize Your Order</h2>
          </header>
          <div className="custom-field-row">
            <QuantityStepper value={qty} onChange={setQty} itemName="your design" />
          </div>
          <label className="custom-label">
            Design Instructions
            <span className="custom-label-hint">Tell us how you want your artwork positioned or printed.</span>
            <textarea
              rows={3}
              value={placement}
              placeholder="e.g. Place the front artwork on the left chest, about 4 inches wide, and the back artwork centred, about 10 inches wide."
              onChange={(e) => setPlacement(e.target.value)}
            />
          </label>
        </section>

        <section className="custom-section">
          <header className="custom-section-head">
            <span className="custom-section-number">05</span>
            <h2>Your Contact Details</h2>
          </header>
          <div className="form-grid">
            <label>
              Name
              <input
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>
            <label>
              Phone
              <input
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </label>
          </div>
        </section>

        <section className="custom-section">
          <header className="custom-section-head">
            <span className="custom-section-number">06</span>
            <h2>Review &amp; Submit</h2>
          </header>
          <CustomizationSummary
            categoryName={selectedCategory?.name ?? category}
            color={color}
            size={size}
            qty={qty}
            sides={sides}
            placement={placement}
          />
          {submitError && <span className="field-error">{submitError}</span>}
          <button className="button custom-submit" type="submit" disabled={submitting}>
            {submitting ? 'Submitting…' : 'SUBMIT YOUR DESIGN'}
            {!submitting && <ArrowRight size={16} aria-hidden="true" />}
          </button>
        </section>
      </form>
    </div>
  )
}
