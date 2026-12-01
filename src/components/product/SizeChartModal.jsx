import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

const ROWS = [
  { size: 'S', chest: 38, length: 26 },
  { size: 'M', chest: 40, length: 27 },
  { size: 'L', chest: 42, length: 28 },
  { size: 'XL', chest: 44, length: 29 },
]

export default function SizeChartModal({ open, onClose }) {
  const closeRef = useRef(null)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()

    function handleKey(e) {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab') e.preventDefault() // single focusable element: keep focus trapped
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-ink/60" onClick={onClose} />
      <div role="dialog" aria-modal="true" className="relative bg-white p-6 w-80">
        <button ref={closeRef} aria-label="Close size chart" onClick={onClose} className="absolute top-4 right-4">
          <X size={20} strokeWidth={1.5} />
        </button>
        <h3 className="font-display uppercase text-2xl font-extrabold mb-4">Size Chart</h3>
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-border">
              <th className="py-2">Size</th>
              <th className="py-2">Chest (in)</th>
              <th className="py-2">Length (in)</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.size} className="border-b border-border">
                <td className="py-2">{r.size}</td>
                <td className="py-2">{r.chest}</td>
                <td className="py-2">{r.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
