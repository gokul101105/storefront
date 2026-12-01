import { useState } from 'react'
import Button from '../shared/Button'
import { readStorage, writeStorage } from '../../lib/storage'

const MAX_SIZE = 5 * 1024 * 1024
const SIZES = ['S', 'M', 'L', 'XL']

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
      setError('Only PNG or JPG files are allowed')
      return
    }
    if (selected.size > MAX_SIZE) {
      setError('File must be under 5 MB')
      return
    }
    setError(null)
    setFile(selected)
    setPreview(URL.createObjectURL(selected))
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!file) {
      setError('Please upload a design')
      return
    }
    const submissions = readStorage('dripp_custom_designs', [])
    writeStorage('dripp_custom_designs', [...submissions, { fileName: file.name, size, color, qty }])
    setSubmitted(true)
  }

  if (submitted) {
    return <p className="text-sm font-bold">Design received! We'll follow up with pricing and timeline.</p>
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-sm">
      <input type="file" accept="image/png,image/jpeg" onChange={handleFile} aria-label="Upload design" />
      {preview && <img src={preview} alt="Design preview" className="w-32 h-32 object-cover" />}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <select value={size} onChange={(e) => setSize(e.target.value)} aria-label="Size" className="border border-border px-3 py-2 text-sm">
        {SIZES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>

      <input type="text" value={color} onChange={(e) => setColor(e.target.value)} placeholder="Color" aria-label="Color" className="border border-border px-3 py-2 text-sm" />

      <input type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value))} aria-label="Quantity" className="border border-border px-3 py-2 text-sm" />

      <Button type="submit">Submit Design</Button>
    </form>
  )
}
