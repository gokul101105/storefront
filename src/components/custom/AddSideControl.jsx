import { useState } from 'react'
import { Plus } from 'lucide-react'

export default function AddSideControl({ onAdd, disabled }) {
  const [label, setLabel] = useState('')

  function handleAdd() {
    onAdd(label.trim())
    setLabel('')
  }

  if (disabled) {
    return <p className="artwork-dropzone-meta">Maximum number of sides reached.</p>
  }

  return (
    <div className="add-side-control">
      <input
        type="text"
        placeholder="e.g. Left Sleeve, Pocket"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            handleAdd()
          }
        }}
        aria-label="New side name"
      />
      <button type="button" className="button secondary add-side-button" onClick={handleAdd}>
        <Plus size={15} aria-hidden="true" /> Add another side
      </button>
    </div>
  )
}
