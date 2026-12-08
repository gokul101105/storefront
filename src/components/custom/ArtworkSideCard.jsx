import { useId, useRef, useState } from 'react'
import { UploadCloud, X } from 'lucide-react'
import { ACCEPTED_ARTWORK_TYPES, MAX_FILES_PER_SIDE, formatFileSize } from '../../lib/artworkUpload'

export default function ArtworkSideCard({ side, hint, onAddFiles, onRemoveFile, onRemoveSide, onRelabel }) {
  const inputId = useId()
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)
  const atLimit = side.files.length >= MAX_FILES_PER_SIDE

  function openPicker() {
    if (!atLimit) inputRef.current?.click()
  }

  function handleFiles(fileList) {
    if (!fileList?.length || atLimit) return
    onAddFiles(Array.from(fileList))
  }

  return (
    <div className="artwork-side">
      <div className="artwork-side-head">
        {side.custom ? (
          <input
            type="text"
            className="artwork-side-label-input"
            value={side.label}
            onChange={(e) => onRelabel(e.target.value)}
            aria-label="Side name"
          />
        ) : (
          <span className="artwork-side-label">{side.label}</span>
        )}
        {side.custom && (
          <button type="button" className="icon artwork-side-remove" aria-label={`Remove ${side.label} side`} onClick={onRemoveSide}>
            <X size={14} aria-hidden="true" />
          </button>
        )}
      </div>

      {side.files.length > 0 && (
        <ul className="artwork-file-list">
          {side.files.map((f) => (
            <li className="artwork-file" key={f.id}>
              <img src={f.preview} alt="" className="artwork-file-thumb" />
              <div className="artwork-file-info">
                <p className="artwork-file-name">{f.file.name}</p>
                <p className="artwork-file-size">{formatFileSize(f.file.size)}</p>
                {f.error && <span className="field-error">{f.error}</span>}
              </div>
              <button type="button" className="artwork-file-remove" aria-label={`Remove ${f.file.name}`} onClick={() => onRemoveFile(f.id)}>
                <X size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {!atLimit && (
        <div
          className={`artwork-dropzone${dragOver ? ' drag-over' : ''}`}
          role="button"
          tabIndex={0}
          aria-label={`${side.label}: drag and drop or browse files`}
          onClick={openPicker}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              openPicker()
            }
          }}
          onDragOver={(e) => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragOver(false)
            handleFiles(e.dataTransfer.files)
          }}
        >
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept={ACCEPTED_ARTWORK_TYPES.join(',')}
            multiple
            className="sr-only"
            onChange={(e) => {
              handleFiles(e.target.files)
              e.target.value = ''
            }}
          />
          <UploadCloud size={20} aria-hidden="true" />
          <p className="artwork-dropzone-text">
            {side.files.length ? 'Drag more artwork here, or ' : 'Drag and drop your artwork here, or '}
            <span className="text-link">browse files</span>
          </p>
          <p className="artwork-dropzone-meta">{hint}</p>
        </div>
      )}
      {atLimit && <p className="artwork-dropzone-meta">Maximum {MAX_FILES_PER_SIDE} images added for this side.</p>}
    </div>
  )
}
