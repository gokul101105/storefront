import { SlidersHorizontal } from 'lucide-react'
import { getCategories } from '../../services/categoryService'

const SIZES = ['S', 'M', 'L', 'XL']
const TAGS = [
  ['new', 'New'],
  ['bestseller', 'Bestseller'],
  ['print', 'Print'],
]

// Filter values live in the URL; this panel only reads them and reports changes.
export default function FilterPanel({ filters, onChange, onClear, colors, open, onToggle }) {
  const categories = getCategories()

  function set(key, value) {
    onChange({ ...filters, [key]: value || undefined })
  }

  return (
    <div className="shop-filters" data-open={open ? 'true' : 'false'}>
      <div className="shop-filter-header">
        <h2>Filters</h2>
        <button type="button" className="text-link" onClick={onClear}>
          Clear all
        </button>
      </div>

      <div className="shop-filter-groups">
        <label>
          Category
          <select value={filters.category ?? ''} onChange={(e) => set('category', e.target.value)}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Size
          <select value={filters.size ?? ''} onChange={(e) => set('size', e.target.value)}>
            <option value="">All sizes</option>
            {SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>

        <label>
          Colour
          <select value={filters.color ?? ''} onChange={(e) => set('color', e.target.value)}>
            <option value="">All colours</option>
            {colors.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label>
          Tag
          <select value={filters.tag ?? ''} onChange={(e) => set('tag', e.target.value)}>
            <option value="">All tags</option>
            {TAGS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <fieldset className="shop-price-range">
          <legend>Price</legend>
          <label>
            Min
            <input
              type="number"
              min="0"
              inputMode="numeric"
              value={filters.minPrice ?? ''}
              onChange={(e) => set('minPrice', e.target.value)}
            />
          </label>
          <label>
            Max
            <input
              type="number"
              min="0"
              inputMode="numeric"
              value={filters.maxPrice ?? ''}
              onChange={(e) => set('maxPrice', e.target.value)}
            />
          </label>
        </fieldset>
      </div>
      {onToggle && (
        <button type="button" className="text-link" onClick={onToggle}>
          Done
        </button>
      )}
    </div>
  )
}

export function FilterToggle({ open, onToggle }) {
  return (
    <button
      type="button"
      className="button secondary shop-filter-toggle"
      aria-expanded={open}
      aria-controls="shop-filters"
      onClick={onToggle}
    >
      <SlidersHorizontal size={15} aria-hidden="true" /> Filters
    </button>
  )
}
