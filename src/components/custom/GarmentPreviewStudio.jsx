import { useState } from 'react'
import { Maximize2 } from 'lucide-react'
import Dialog from '../shared/Dialog'

export default function GarmentPreviewStudio({ sides, category, color }) {
  const [requestedKey, setRequestedKey] = useState(sides[0]?.key ?? 'front')
  const [activeIndex, setActiveIndex] = useState(0)
  const [zoomed, setZoomed] = useState(null)

  // If the side a customer was viewing gets removed (e.g. they delete a
  // custom side mid-review), fall back to the first remaining side instead
  // of storing corrected state in an effect.
  const showAll = requestedKey === 'all'
  const activeKey = showAll || sides.some((s) => s.key === requestedKey) ? requestedKey : sides[0]?.key
  const activeSide = sides.find((s) => s.key === activeKey) ?? sides[0]

  const files = activeSide?.files ?? []
  const activeFile = files[activeIndex] ?? files[0]

  function selectSide(key) {
    setRequestedKey(key)
    setActiveIndex(0)
  }

  return (
    <div className="preview-studio">
      <div className="preview-studio-controls">
        <div className="segmented-control" role="group" aria-label="Preview side">
          {sides.map((s) => (
            <button key={s.key} type="button" aria-pressed={activeKey === s.key} onClick={() => selectSide(s.key)}>
              {s.label}
            </button>
          ))}
          <button type="button" aria-pressed={activeKey === 'all'} onClick={() => selectSide('all')}>
            All
          </button>
        </div>
        {!showAll && <span className="preview-view-label">{activeSide?.label?.toUpperCase()} VIEW</span>}
      </div>

      {showAll ? (
        <div className="preview-frames preview-frames-all">
          {sides.map((s) => (
            <figure className="preview-frame" key={s.key}>
              <div className="preview-canvas">
                {s.files[0] ? (
                  <img src={s.files[0].preview} alt={`Your uploaded ${s.label} design`} />
                ) : (
                  <span className="cart-image-placeholder">{s.label} artwork appears here</span>
                )}
              </div>
              <figcaption className="preview-frame-foot">
                <span>
                  {s.label}
                  {s.files.length > 1 ? ` (+${s.files.length - 1})` : ''}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <figure className="preview-frame preview-frame-single">
          <div className="preview-canvas">
            {activeFile ? (
              <img src={activeFile.preview} alt={`Your uploaded ${activeSide.label} design`} />
            ) : (
              <span className="cart-image-placeholder">{activeSide?.label} artwork appears here</span>
            )}
          </div>
          <figcaption className="preview-frame-foot">
            <span>{activeSide?.label}</span>
            {activeFile && (
              <button type="button" className="icon" aria-label="Zoom artwork" onClick={() => setZoomed(activeFile)}>
                <Maximize2 size={14} aria-hidden="true" />
              </button>
            )}
          </figcaption>

          {files.length > 1 && (
            <div className="preview-thumbs" role="group" aria-label={`${activeSide.label} images`}>
              {files.map((f, i) => (
                <button
                  key={f.id}
                  type="button"
                  className="preview-thumb"
                  aria-pressed={i === activeIndex}
                  aria-label={`Show image ${i + 1}`}
                  onClick={() => setActiveIndex(i)}
                >
                  <img src={f.preview} alt="" />
                </button>
              ))}
            </div>
          )}
        </figure>
      )}

      {category && (
        <p className="preview-selection-line">
          {category}
          {color ? ` · ${color}` : ''}
        </p>
      )}

      <p className="preview-notice">Preview is for reference. Final print placement and colours may vary.</p>

      {zoomed && (
        <Dialog title={`${activeSide?.label} artwork`} close={() => setZoomed(null)}>
          <div className="preview-zoom">
            <img src={zoomed.preview} alt={`Your uploaded ${activeSide?.label} design, enlarged`} />
          </div>
        </Dialog>
      )}
    </div>
  )
}
