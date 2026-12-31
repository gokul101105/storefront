import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { getCategories } from '../../services/categoryService'
import { createCustomDesignDraft } from '../../services/customDesignService'
import { useCartStore } from '../../store/cartStore'
import { getCustomizationOptions } from '../../services/customizationOptionService'
import { MAX_SIDES, validateArtworkFile } from '../../lib/artworkUpload'
import GarmentPreviewStudio from '../custom/GarmentPreviewStudio'
import GarmentCategoryCards from '../custom/GarmentCategoryCards'
import ColorSelector from '../product/ColorSelector'
import CustomSizeSelector from '../custom/CustomSizeSelector'
import QuantityStepper from '../product/QuantityStepper'
import ArtworkSideCard from '../custom/ArtworkSideCard'
import AddSideControl from '../custom/AddSideControl'
import ArtworkGuidelines from '../custom/ArtworkGuidelines'
import CustomizationSummary from '../custom/CustomizationSummary'
import EmptyState from '../shared/EmptyState'
import ErrorState from '../shared/ErrorState'

const INITIAL_SIDES = [
  { key: 'front', label: 'Front', custom: false, files: [], placement: { x: 50, y: 50, scale: 1, locked: false } },
  { key: 'back', label: 'Back', custom: false, files: [], placement: { x: 50, y: 50, scale: 1, locked: false } },
]

let nextSideId = 1

function loadPreviewImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Could not prepare the garment preview.'))
    image.src = new URL(src, window.location.origin).toString()
  })
}

async function makePreviewScreenshot(garmentUrl, artworkUrl, placement) {
  const [garment, artwork] = await Promise.all([loadPreviewImage(garmentUrl), loadPreviewImage(artworkUrl)])
  const canvas = document.createElement('canvas')
  canvas.width = 800
  canvas.height = 1000
  const context = canvas.getContext('2d')
  context.clearRect(0, 0, canvas.width, canvas.height)
  const garmentScale = Math.min(canvas.width / garment.width, canvas.height / garment.height)
  const garmentWidth = garment.width * garmentScale
  const garmentHeight = garment.height * garmentScale
  context.drawImage(garment, (canvas.width - garmentWidth) / 2, (canvas.height - garmentHeight) / 2, garmentWidth, garmentHeight)

  const artworkWidth = canvas.width * 0.34 * Number(placement?.scale ?? 1)
  const artworkScale = artworkWidth / artwork.width
  const artworkHeight = artwork.height * artworkScale
  context.drawImage(
    artwork,
    (Number(placement?.x ?? 50) / 100) * canvas.width - artworkWidth / 2,
    (Number(placement?.y ?? 50) / 100) * canvas.height - artworkHeight / 2,
    artworkWidth,
    artworkHeight,
  )
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Could not create the garment preview.')), 'image/webp', .88)
  })
}

export default function CustomDesignForm() {
  const allCategories = getCategories()
  const navigate = useNavigate()
  const addCustomItem = useCartStore((s) => s.addCustomItem)
  const [options, setOptions] = useState(null)
  const [optionsError, setOptionsError] = useState(null)
  const [retryToken, setRetryToken] = useState(0)
  const [sides, setSides] = useState(INITIAL_SIDES)
  const [category, setCategory] = useState('')
  const [size, setSize] = useState('')
  const [color, setColor] = useState('')
  const [qty, setQty] = useState(1)
  const [placement, setPlacement] = useState('')
  const [submitError, setSubmitError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    let current = true
    setOptionsError(null)
    getCustomizationOptions()
      .then((rows) => {
        if (!current) return
        setOptions(rows)
        const first = rows.find((r) => r.enabled)
        if (first) {
          setCategory(first.categorySlug)
          setColor(first.colors[0] ?? '')
          setSize(first.sizes[0] ?? '')
        }
      })
      .catch((err) => {
        if (current) setOptionsError(err.message)
      })
    return () => {
      current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [retryToken])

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
    setSides((list) => [...list, { key, label: label || 'Additional Side', custom: true, files: [], placement: { x: 50, y: 50, scale: 1, locked: false } }])
  }

  function updatePlacement(sideKey, patch) {
    setSides((list) => list.map((side) => side.key === sideKey
      ? { ...side, placement: { x: 50, y: 50, scale: 1, locked: false, ...side.placement, ...patch } }
      : side))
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

  function retryOptions() {
    setOptions(null)
    setOptionsError(null)
    setRetryToken((n) => n + 1)
  }

  function changeCategory(nextSlug) {
    setCategory(nextSlug)
    const option = options?.find((r) => r.categorySlug === nextSlug)
    setColor((current) => (option?.colors.includes(current) ? current : option?.colors[0] ?? ''))
    setSize((current) => (option?.sizes.includes(current) ? current : option?.sizes[0] ?? ''))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const totalFiles = sides.reduce((sum, s) => sum + s.files.length, 0)
    const option = options?.find((r) => r.categorySlug === category)
    if (!category) {
      setSubmitError('Select a garment category.')
      return
    }
    if (option?.colors.length && !color) {
      setSubmitError('Select a colour.')
      return
    }
    if (option?.sizes.length && !size) {
      setSubmitError('Select a size.')
      return
    }
    if (!totalFiles) {
      setSubmitError('Upload at least one design to continue.')
      return
    }
    setSubmitError(null)
    setSubmitting(true)

    try {
      const formData = new FormData()
      formData.append('category', category)
      formData.append('size', size)
      formData.append('color', color)
      formData.append('qty', qty)
      formData.append('placement', placement)
      formData.append('sidesMeta', JSON.stringify(sides.map((s) => ({ key: s.key, label: s.label }))))
      sides.forEach((s) => s.files.forEach((f) => formData.append(`design_${s.key}`, f.file)))

      const preview = selectedCategory?.colorPreviewImages?.find((item) => item.color === color)
      const previewMeta = []
      for (const side of sides) {
        const artwork = side.files[0]
        const garmentUrl = side.key === 'back' ? preview?.backImageUrl : preview?.frontImageUrl
        if (!artwork?.preview || !garmentUrl || !side.placement?.locked) continue
        const screenshot = await makePreviewScreenshot(garmentUrl, artwork.preview, side.placement)
        formData.append(`preview_${side.key}`, screenshot, `${side.key}-garment-preview.webp`)
        previewMeta.push({ key: side.key, label: side.label })
      }
      formData.append('previewMeta', JSON.stringify(previewMeta))

      const draft = await createCustomDesignDraft(formData)
      addCustomItem(draft)
      navigate('/cart')
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="notice">
        <strong>Design received.</strong>
        <p>We will follow up with pricing and a production timeline.</p>
      </div>
    )
  }

  if (optionsError) {
    return (
      <ErrorState
        message={optionsError || 'Could not load customization options.'}
        retry={retryOptions}
      />
    )
  }

  if (options === null) {
    return (
      <div className="custom-studio" aria-busy="true" aria-live="polite">
        <div className="custom-studio-preview">
          <div className="skeleton-block custom-preview-skeleton" />
        </div>
        <div className="custom-studio-fields">
          <div className="custom-section">
            <div className="skeleton-line short" />
            <div className="garment-cards">
              <div className="skeleton-block custom-garment-skeleton" />
              <div className="skeleton-block custom-garment-skeleton" />
              <div className="skeleton-block custom-garment-skeleton" />
              <div className="skeleton-block custom-garment-skeleton" />
            </div>
          </div>
          <div className="custom-section">
            <div className="skeleton-line short" />
            <div className="color-cards">
              <div className="skeleton-block custom-card-skeleton" />
              <div className="skeleton-block custom-card-skeleton" />
              <div className="skeleton-block custom-card-skeleton" />
              <div className="skeleton-block custom-card-skeleton" />
            </div>
            <div className="skeleton-line short" />
            <div className="custom-size-buttons">
              <div className="skeleton-block custom-size-skeleton" />
              <div className="skeleton-block custom-size-skeleton" />
              <div className="skeleton-block custom-size-skeleton" />
              <div className="skeleton-block custom-size-skeleton" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  // A category can be a real catalogue entry (has its own photo) or an
  // "extra" one an admin typed into CustomizationManager with no matching
  // catalogue record — fall back to its stored categoryName with no image.
  const categories = options
    .filter((r) => r.enabled)
    .map((r) => {
      const catalogueCategory = allCategories.find((c) => c.slug === r.categorySlug)
      return {
        ...(catalogueCategory ?? { slug: r.categorySlug, name: r.categoryName }),
        name: catalogueCategory?.name ?? r.categoryName,
        imageUrl: r.imageUrl || catalogueCategory?.imageUrl || '',
        colorPreviewImages: r.colorPreviewImages ?? [],
      }
    })

  if (!categories.length) {
    return (
      <EmptyState
        title="Customization isn't available right now"
        text="Check back soon — we're not accepting custom design uploads for any garment at the moment."
      />
    )
  }

  const selectedCategory = categories.find((c) => c.slug === category)
  const selectedOption = options.find((r) => r.categorySlug === category)
  const colorOptions = (selectedOption?.colors ?? []).map((name) => ({ name }))
  const availableSizes = selectedOption?.sizes ?? []

  return (
    <div className="custom-studio">
      <div className="custom-studio-preview">
        <GarmentPreviewStudio
          sides={sides}
          category={selectedCategory?.name}
          color={color}
          colorPreviewImages={selectedCategory?.colorPreviewImages}
          onPlacementChange={updatePlacement}
        />
      </div>

      <form className="custom-studio-fields" onSubmit={handleSubmit}>
        <section className="custom-section">
          <header className="custom-section-head">
            <span className="custom-section-number">01</span>
            <h2>Choose Your Garment</h2>
          </header>
          <GarmentCategoryCards categories={categories} value={category} onChange={changeCategory} />
        </section>

        <section className="custom-section">
          <header className="custom-section-head">
            <span className="custom-section-number">02</span>
            <h2>Select Colour &amp; Size</h2>
          </header>
          <div className="custom-color-size-stack">
            <ColorSelector colors={colorOptions} value={color} onChange={setColor} variant="cards" />
            <CustomSizeSelector sizes={availableSizes} value={size} onChange={setSize} />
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
