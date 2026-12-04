import { SlidersHorizontal } from 'lucide-react'
import { getCategories } from '../../services/categoryService'
import { SHOP_SECTION_TAGS } from '../../services/productService'
import { formatPrice } from '../../lib/format'

const SIZES = ['S', 'M', 'L', 'XL']
const TAGS = [
  ...SHOP_SECTION_TAGS,
  ['print', 'Print'],
]

// Filter values live in the URL; this panel only reads them and reports changes.
// Price bounds come from the shop page's already-fetched product list rather
// than this panel re-fetching the whole catalogue itself.
export default function FilterPanel({ filters, onChange, onClear, colors, bounds, open, onToggle, curated = false }) {
  const categories = getCategories()
  const minPrice = filters.minPrice ? Number(filters.minPrice) : bounds.min
  const maxPrice = filters.maxPrice ? Number(filters.maxPrice) : bounds.max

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

        {!curated && <label>
          Tag
          <select value={filters.tag ?? ''} onChange={(e) => set('tag', e.target.value)}>
            <option value="">All tags</option>
            {TAGS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>}

        <fieldset className="shop-price-range">
          <legend>Price</legend>
          <label>
            Min
            <input
              type="range"
              min={bounds.min}
              max={bounds.max}
              value={Math.min(minPrice, maxPrice)}
              onChange={(e) => set('minPrice', Math.min(Number(e.target.value), maxPrice))}
            />
            <span className="price-range-value">{formatPrice(minPrice)}</span>
          </label>
          <label>
            Max
            <input
              type="range"
              min={bounds.min}
              max={bounds.max}
              value={Math.max(maxPrice, minPrice)}
              onChange={(e) => set('maxPrice', Math.max(Number(e.target.value), minPrice))}
            />
            <span className="price-range-value">{formatPrice(maxPrice)}</span>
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
