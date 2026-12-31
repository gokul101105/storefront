import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react'
import Dialog from '../shared/Dialog'

export default function GarmentPreviewStudio({ sides, category, color, colorPreviewImages = [], onPlacementChange }) {
  const [requestedKey, setRequestedKey] = useState(sides[0]?.key ?? 'front')
  const [activeIndex, setActiveIndex] = useState(0)
  const [zoomed, setZoomed] = useState(null)
  const [previewSide, setPreviewSide] = useState('front')
  const [activityToken, setActivityToken] = useState(0)

  const showAll = requestedKey === 'all'
  const activeKey = showAll || sides.some((s) => s.key === requestedKey) ? requestedKey : sides[0]?.key
  const activeSide = sides.find((s) => s.key === activeKey) ?? sides[0]
  const preview = colorPreviewImages.find((item) => item.color === color)
  const hasTurntable = Boolean(preview?.frontImageUrl && preview?.backImageUrl)
  const previewAssetSide = preview?.frontImageUrl ? 'front' : preview?.backImageUrl ? 'back' : ''
  const hasGarmentPreview = Boolean(previewAssetSide)
  const visibleSide = hasTurntable ? previewSide : previewAssetSide || activeSide?.key
  const sideState = sides.find((s) => s.key === visibleSide) ?? activeSide
  const files = sideState?.files ?? []
  const activeFile = files[activeIndex] ?? files[0]
  const placement = sideState?.placement ?? { x: 50, y: 50, scale: 1, locked: false }

  // Do not continuously rotate the artwork. If the customer leaves the
  // preview untouched, advance one side after five seconds and restart the
  // idle timer. Arrow clicks reset the same timer.
  useEffect(() => {
    if (!hasTurntable || showAll) return undefined
    const timer = window.setTimeout(() => {
      setPreviewSide((side) => side === 'front' ? 'back' : 'front')
      setActivityToken((value) => value + 1)
    }, 5000)
    return () => window.clearTimeout(timer)
  }, [hasTurntable, showAll, activityToken])

  function markActivity() {
    setActivityToken((value) => value + 1)
  }

  function movePreview(direction) {
    setPreviewSide((side) => direction === 'next' ? (side === 'front' ? 'back' : 'front') : (side === 'front' ? 'back' : 'front'))
    setActiveIndex(0)
    markActivity()
  }

  function selectSide(key) {
    setRequestedKey(key)
    setActiveIndex(0)
    if (key === 'front' || key === 'back') {
      setPreviewSide(key)
      markActivity()
    }
  }

  function dragArtwork(event) {
    if (!onPlacementChange || placement.locked || !event.currentTarget.parentElement) return
    event.preventDefault()
    event.stopPropagation()
    const overlay = event.currentTarget
    const canvas = overlay.parentElement.getBoundingClientRect()
    const startX = event.clientX
    const startY = event.clientY
    const startPlacement = { x: placement.x, y: placement.y }
    overlay.setPointerCapture?.(event.pointerId)
    const move = (moveEvent) => {
      // Keep artwork inside the central garment area instead of the image margins.
      const x = Math.max(25, Math.min(75, startPlacement.x + ((moveEvent.clientX - startX) / canvas.width) * 100))
      const y = Math.max(20, Math.min(80, startPlacement.y + ((moveEvent.clientY - startY) / canvas.height) * 100))
      onPlacementChange(visibleSide, { x, y })
      markActivity()
    }
    const stop = () => {
      overlay.removeEventListener('pointermove', move)
      overlay.removeEventListener('pointerup', stop)
      overlay.removeEventListener('pointercancel', stop)
    }
    overlay.addEventListener('pointermove', move)
    overlay.addEventListener('pointerup', stop)
    overlay.addEventListener('pointercancel', stop)
  }

  function lockPlacement() {
    onPlacementChange?.(visibleSide, { locked: true })
    markActivity()
  }

  function unlockPlacement() {
    onPlacementChange?.(visibleSide, { locked: false })
    markActivity()
  }

  function resizeArtwork(event) {
    onPlacementChange?.(visibleSide, { scale: Number(event.target.value) })
    markActivity()
  }

  function renderGarmentPreview() {
    if (!hasGarmentPreview) {
      return activeFile
        ? <img src={activeFile.preview} alt={`Your uploaded ${activeSide?.label} design`} />
        : <span className="cart-image-placeholder">{activeSide?.label} artwork appears here</span>
    }

    const imageSide = hasTurntable ? previewSide : previewAssetSide
    const garmentFile = sides.find(item => item.key === imageSide)?.files?.[0]
    return <div className="garment-preview-stack">
      <div className="garment-turntable garment-turntable-static" aria-describedby="garment-preview-instructions">
        <img key={imageSide} className="garment-view-image" src={preview[imageSide + 'ImageUrl']} alt={`${color} garment ${imageSide} view`} />
      {garmentFile?.preview && <>
        <img
          className={`garment-artwork-overlay${placement.locked ? ' is-locked' : ''}`}
          src={garmentFile.preview}
          alt={`Your uploaded ${imageSide} artwork`}
          style={{
            left: `${placement.x}%`,
            top: `${placement.y}%`,
            width: `${34 * Number(placement.scale ?? 1)}%`,
            height: `${34 * Number(placement.scale ?? 1)}%`,
          }}
          onPointerDown={dragArtwork}
          draggable="false"
        />
      </>}
      {hasTurntable && <>
        <button type="button" className="garment-preview-arrow garment-preview-arrow-left" aria-label="Show front garment view" onClick={() => movePreview('previous')}>
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <button type="button" className="garment-preview-arrow garment-preview-arrow-right" aria-label="Show back garment view" onClick={() => movePreview('next')}>
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </>}
      </div>
      {garmentFile?.preview && <div className="garment-placement-controls">
        {!placement.locked && <label className="garment-placement-size">
          <span>Design size: {Math.round(Number(placement.scale ?? 1) * 100)}%</span>
          <input type="range" min="0.4" max="1.8" step="0.05" value={placement.scale ?? 1} onChange={resizeArtwork} aria-label="Adjust design size" aria-valuetext={`${Math.round(Number(placement.scale ?? 1) * 100)} percent`} />
        </label>}
        {placement.locked
          ? <button type="button" className="button small garment-placement-lock" onClick={unlockPlacement}>Unlock placement</button>
          : <button type="button" className="button small garment-placement-lock" onClick={lockPlacement}>Okay, lock placement</button>}
      </div>}
    </div>
  }

  return <div className="preview-studio">
    <div className="preview-studio-controls">
      <div className="segmented-control" role="group" aria-label="Preview side">
        {sides.map((s) => <button key={s.key} type="button" aria-pressed={activeKey === s.key} onClick={() => selectSide(s.key)}>{s.label}</button>)}
        <button type="button" aria-pressed={activeKey === 'all'} onClick={() => selectSide('all')}>All</button>
      </div>
      {!showAll && <span className="preview-view-label">{hasTurntable ? previewSide.toUpperCase() + ' VIEW' : activeSide?.label?.toUpperCase() + ' VIEW'}</span>}
    </div>

    {showAll ? <div className="preview-frames preview-frames-all">
      {sides.map((s) => <figure className="preview-frame" key={s.key}>
        <div className="preview-canvas preview-canvas-side">{s.files[0] ? <img src={s.files[0].preview} alt={`Your uploaded ${s.label} design`} /> : <span className="cart-image-placeholder">{s.label} artwork appears here</span>}</div>
        <figcaption className="preview-frame-foot"><span>{s.label}{s.files.length > 1 ? ` (+${s.files.length - 1})` : ''}</span></figcaption>
      </figure>)}
    </div> : <figure className="preview-frame preview-frame-single">
      <div className="preview-canvas">{renderGarmentPreview()}</div>
      <figcaption className="preview-frame-foot">
        <span>{hasGarmentPreview ? `${color} garment` : activeSide?.label}</span>
        {activeFile && <button type="button" className="icon" aria-label="Zoom artwork" onClick={() => setZoomed(activeFile)}><Maximize2 size={14} aria-hidden="true" /></button>}
      </figcaption>
      {!hasTurntable && files.length > 1 && <div className="preview-thumbs" role="group" aria-label={`${activeSide.label} images`}>
        {files.map((f, i) => <button key={f.id} type="button" className="preview-thumb" aria-pressed={i === activeIndex} aria-label={`Show image ${i + 1}`} onClick={() => setActiveIndex(i)}><img src={f.preview} alt="" /></button>)}
      </div>}
    </figure>}

    {category && <p className="preview-selection-line">{category}{color ? ` · ${color}` : ''}</p>}
    {!showAll && hasGarmentPreview && files[0]?.preview && <p className="preview-notice" id="garment-preview-instructions">Drag the artwork to position it. Adjust the size, then lock the placement when it looks right.</p>}
    <p className="preview-notice">Preview is for reference. Final print placement and colours may vary.</p>
    {zoomed && <Dialog title={`${activeSide?.label} artwork`} close={() => setZoomed(null)}><div className="preview-zoom"><img src={zoomed.preview} alt={`Your uploaded ${activeSide?.label} design, enlarged`} /></div></Dialog>}
  </div>
}
