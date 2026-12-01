import { useState } from 'react'
import { X, SlidersHorizontal } from 'lucide-react'
import { getCategories } from '../../services/categoryService'

const SIZES = ['S', 'M', 'L', 'XL']
const TAGS = ['new', 'bestseller', 'print']

export default function FilterPanel({ filters, onChange, onClear, colors }) {
  const [open, setOpen] = useState(false)
  const categories = getCategories()

  function set(key, value) {
    onChange({ ...filters, [key]: value || undefined })
  }

  const body = (
    <div className="flex flex-col gap-6">
      <Field label="Category">
        <select value={filters.category ?? ''} onChange={(e) => set('category', e.target.value)} className="border border-border px-2 py-2 text-sm w-full">
          <option value="">All</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
      </Field>

      <Field label="Size">
        <div className="flex gap-2">
          {SIZES.map((s) => (
            <button
              key={s}
              onClick={() => set('size', filters.size === s ? undefined : s)}
              className={`w-9 h-9 text-sm border border-border ${filters.size === s ? 'bg-ink text-white' : ''}`}
            >
              {s}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Color">
        <select value={filters.color ?? ''} onChange={(e) => set('color', e.target.value)} className="border border-border px-2 py-2 text-sm w-full">
          <option value="">All</option>
          {colors.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </Field>

      <Field label="Price">
        <div className="flex gap-2">
          <input type="number" placeholder="Min" value={filters.minPrice ?? ''} onChange={(e) => set('minPrice', e.target.value)} className="border border-border px-2 py-2 text-sm w-full" />
          <input type="number" placeholder="Max" value={filters.maxPrice ?? ''} onChange={(e) => set('maxPrice', e.target.value)} className="border border-border px-2 py-2 text-sm w-full" />
        </div>
      </Field>

      <Field label="Tag">
        <select value={filters.tag ?? ''} onChange={(e) => set('tag', e.target.value)} className="border border-border px-2 py-2 text-sm w-full">
          <option value="">All</option>
          {TAGS.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </Field>

      <button onClick={onClear} className="text-sm font-bold underline text-left">
        Clear all
      </button>
    </div>
  )

  return (
    <>
      <button className="md:hidden flex items-center gap-2 text-sm font-bold uppercase mb-4" onClick={() => setOpen(true)}>
        <SlidersHorizontal size={18} strokeWidth={1.5} /> Filters
      </button>

      <div className="hidden md:block w-56 shrink-0">{body}</div>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-ink/60" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-72 bg-white p-6 overflow-y-auto">
            <button aria-label="Close filters" onClick={() => setOpen(false)} className="mb-6">
              <X size={24} strokeWidth={1.5} />
            </button>
            {body}
          </div>
        </div>
      )}
    </>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-[2px] mb-2">{label}</p>
      {children}
    </div>
  )
}
