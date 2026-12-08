import { useState } from 'react'
import { Check, ChevronDown, SlidersHorizontal } from 'lucide-react'
import { getCategories } from '../../services/categoryService'
import { SHOP_SECTION_TAGS } from '../../services/productService'
import { formatPrice } from '../../lib/format'
import { swatchColor } from '../../lib/swatches'
import Dialog from '../shared/Dialog'

const SIZES = ['S', 'M', 'L', 'XL']
const TAGS = [
  ...SHOP_SECTION_TAGS,
  ['print', 'Print'],
]
const ACTIVE_FILTER_KEYS = ['category', 'size', 'color', 'tag', 'maxPrice']

// Local to this panel — the five sections share identical expand/collapse
// chrome, but each holds different content, so a tiny wrapper beats
// repeating the header/chevron/inert-body markup five times.
function FilterSection({ id, title, isOpen, onToggle, children }) {
  return (
    <div className="shop-filter-group" data-open={isOpen ? 'true' : 'false'}>
      <button
        type="button"
        className="shop-filter-group-toggle"
        aria-expanded={isOpen}
        aria-controls={id}
        onClick={onToggle}
      >
        <span className="field-label">{title}</span>
        <ChevronDown size={16} aria-hidden="true" className="shop-filter-chevron" />
      </button>
      <div id={id} className="shop-filter-group-body" inert={!isOpen}>
        <div className="shop-filter-group-inner">
          <div className="shop-filter-group-content">{children}</div>
        </div>
      </div>
    </div>
  )
}

// Filter values live in the URL; this panel only reads them and reports changes.
// Price bounds come from the shop page's already-fetched product list rather
// than this panel re-fetching the whole catalogue itself.
export default function FilterPanel({
  filters, onChange, onClear, colors, bounds, onToggle, curated = false, resultCount = 0,
}) {
  const categories = getCategories()
  // Floored at 0 rather than bounds.min: when every current product shares
  // one price (min === max), a slider spanning min..max has zero length and
  // can't be dragged at all. 0..max always gives it real room to move.
  const maxPrice = filters.maxPrice ? Number(filters.maxPrice) : bounds.max
  const priceSliderDisabled = !(bounds.max > 0)
  const [openSections, setOpenSections] = useState({ category: true, size: true, color: true, tag: true, price: true })
  const activeCount = ACTIVE_FILTER_KEYS.filter((key) => filters[key]).length

  function toggleSection(key) {
    setOpenSections((previous) => ({ ...previous, [key]: !previous[key] }))
  }

  function set(key, value) {
    onChange({ ...filters, [key]: value || undefined })
  }

  function toggle(key, value) {
    set(key, filters[key] === value ? undefined : value)
  }

  function setMaxPrice(value) {
    set('maxPrice', Number(value) >= bounds.max ? undefined : value)
  }

  const groups = (
    <div className="shop-filter-groups">
      <FilterSection id="filter-category-body" title="Category" isOpen={openSections.category} onToggle={() => toggleSection('category')}>
        <div className="shop-filter-radio-list" role="group" aria-label="Category">
          <button type="button" className="shop-filter-radio-row" aria-pressed={!filters.category} onClick={() => set('category', undefined)}>
            <span className="shop-filter-radio-dot" aria-hidden="true" />
            All categories
          </button>
          {categories.map((c) => (
            <button key={c.slug} type="button" className="shop-filter-radio-row" aria-pressed={filters.category === c.slug} onClick={() => toggle('category', c.slug)}>
              <span className="shop-filter-radio-dot" aria-hidden="true" />
              {c.name}
            </button>
          ))}
        </div>
      </FilterSection>

      <FilterSection id="filter-size-body" title="Size" isOpen={openSections.size} onToggle={() => toggleSection('size')}>
        <div className="choices shop-filter-sizes" role="group" aria-label="Size">
          <button type="button" aria-pressed={!filters.size} onClick={() => set('size', undefined)}>
            All
          </button>
          {SIZES.map((s) => (
            <button key={s} type="button" aria-pressed={filters.size === s} onClick={() => toggle('size', s)}>
              {s}
            </button>
          ))}
        </div>
      </FilterSection>

      <FilterSection id="filter-color-body" title="Colour" isOpen={openSections.color} onToggle={() => toggleSection('color')}>
        <div className="choices shop-filter-colors" role="group" aria-label="Colour">
          <button type="button" className="shop-filter-color-chip" aria-pressed={!filters.color} onClick={() => set('color', undefined)}>
            <i className="shop-filter-swatch shop-filter-swatch-all" aria-hidden="true" />
            All
          </button>
          {colors.map((c) => (
            <button key={c} type="button" className="shop-filter-color-chip" aria-pressed={filters.color === c} onClick={() => toggle('color', c)}>
              <i className="shop-filter-swatch" aria-hidden="true" style={{ background: swatchColor({ name: c }) }}>
                {filters.color === c && <Check size={12} aria-hidden="true" className="shop-filter-swatch-check" />}
              </i>
              {c}
            </button>
          ))}
        </div>
      </FilterSection>

      {!curated && (
        <FilterSection id="filter-tag-body" title="Tag" isOpen={openSections.tag} onToggle={() => toggleSection('tag')}>
          <div className="shop-filter-radio-list" role="group" aria-label="Tag">
            <button type="button" className="shop-filter-radio-row" aria-pressed={!filters.tag} onClick={() => set('tag', undefined)}>
              <span className="shop-filter-radio-dot" aria-hidden="true" />
              All tags
            </button>
            {TAGS.map(([value, label]) => (
              <button key={value} type="button" className="shop-filter-radio-row" aria-pressed={filters.tag === value} onClick={() => toggle('tag', value)}>
                <span className="shop-filter-radio-dot" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </FilterSection>
      )}

      <FilterSection id="filter-price-body" title="Price" isOpen={openSections.price} onToggle={() => toggleSection('price')}>
        <div className="shop-price-slider">
          <input
            type="range"
            aria-label="Maximum price"
            min={0}
            max={bounds.max}
            value={maxPrice}
            disabled={priceSliderDisabled}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
          <div className="shop-price-range-labels">
            <span>{formatPrice(0)}</span>
            <span>{formatPrice(bounds.max)}</span>
          </div>
          <span className="shop-price-slider-value">Up to {formatPrice(maxPrice)}</span>
        </div>
      </FilterSection>
    </div>
  )

  if (onToggle) {
    return (
      <Dialog title="Filters" close={onToggle} drawer>
        <div className="shop-filter-drawer-toolbar">
          {activeCount > 0 && <span className="shop-filter-count-badge">{activeCount}</span>}
          <button type="button" className="text-link" onClick={onClear}>
            Clear all
          </button>
        </div>
        {groups}
        <div className="shop-filter-drawer-footer">
          <button type="button" className="button dark" onClick={onToggle}>
            Show {resultCount} result{resultCount === 1 ? '' : 's'}
          </button>
        </div>
      </Dialog>
    )
  }

  return (
    <div className="shop-filters" id="shop-filters">
      <div className="shop-filter-header">
        <h2>
          <SlidersHorizontal size={16} aria-hidden="true" /> Filters
          {activeCount > 0 && <span className="shop-filter-count-badge">{activeCount}</span>}
        </h2>
        <button type="button" className="text-link" onClick={onClear}>
          Clear all
        </button>
      </div>
      {groups}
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
