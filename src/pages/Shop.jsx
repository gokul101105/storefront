import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { X } from 'lucide-react'
import FilterPanel, { FilterToggle } from '../components/listing/FilterPanel'
import SortSelect from '../components/listing/SortSelect'
import ProductGrid from '../components/listing/ProductGrid'
import { getCategories, getHomeCategories } from '../services/categoryService'
import { formatPrice } from '../lib/format'
import {
  getProducts,
  getProductsByIds,
  getSelectedProductIds,
  getPriceBounds,
  filterProducts,
  sortProducts,
  paginateProducts,
  SHOP_SECTION_TAGS,
} from '../services/productService'

const PER_PAGE = 12

export default function Shop({ sectionTitle }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [categories, setCategories] = useState(getCategories)
  const [allProducts, setAllProducts] = useState([])
  const [curatedProducts, setCuratedProducts] = useState([])
  const productIds = getSelectedProductIds(searchParams)
  const curated = productIds.length > 0
  const catalogue = curated ? curatedProducts : allProducts

  useEffect(() => {
    let current = true
    getHomeCategories()
      .then((rows) => {
        if (!current) return
        const bySlug = new Map([...getCategories(), ...rows].map((category) => [category.slug, category]))
        setCategories([...bySlug.values()])
      })
      .catch(() => {
        // Keep the bundled categories available when the live catalogue is unavailable.
      })
    return () => {
      current = false
    }
  }, [])

  useEffect(() => {
    let current = true
    getProducts()
      .then((rows) => {
        if (current) setAllProducts(rows)
      })
      .catch(() => {
        if (current) setAllProducts([])
      })
    return () => {
      current = false
    }
  }, [])

  useEffect(() => {
    if (!curated) return
    let current = true
    getProductsByIds(productIds)
      .then((rows) => {
        if (current) setCuratedProducts(rows)
      })
      .catch(() => {
        if (current) setCuratedProducts([])
      })
    return () => {
      current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [curated, productIds.join(',')])

  const colors = useMemo(() => [...new Set(allProducts.map((p) => p.color))].sort(), [allProducts])
  const priceBounds = useMemo(() => (allProducts.length ? getPriceBounds(allProducts) : { min: 0, max: 0 }), [allProducts])

  const filters = {
    category: searchParams.get('category') || undefined,
    size: searchParams.get('size') || undefined,
    color: searchParams.get('color') || undefined,
    minPrice: searchParams.get('minPrice') || undefined,
    maxPrice: searchParams.get('maxPrice') || undefined,
    tag: searchParams.get('tag') || undefined,
    q: searchParams.get('q') || undefined,
  }
  const sort = searchParams.get('sort') || (curated ? 'selected' : 'newest')
  const page = Number(searchParams.get('page') || 1)
  const activeCategory = categories.find((c) => c.slug === filters.category)
  const activeSection = SHOP_SECTION_TAGS.find(([tag]) => tag === filters.tag)
  const title = sectionTitle ?? activeSection?.[1] ?? activeCategory?.name ?? 'Shop All'
  const hasFilters = curated || Object.entries(filters).some(([key, value]) => key !== 'q' && value)

  const filtered = filterProducts(catalogue, filters, { curated })
  const sorted = sortProducts(filtered, sort)
  const { items, totalPages } = paginateProducts(sorted, page, PER_PAGE)

  function updateParams(next) {
    const params = new URLSearchParams()
    Object.entries(next).forEach(([key, value]) => {
      if (value) params.set(key, value)
    })
    if (curated) {
      params.set('products', productIds.join(','))
      if (filters.tag) params.set('tag', filters.tag)
    }
    setSearchParams(params)
  }

  // Reuses the same onChange path FilterPanel's own controls already call —
  // not a second source of filter truth, just another way to clear one key.
  const removeFilter = (key) => updateParams({ ...filters, sort, [key]: undefined })
  const activeChips = [
    activeCategory && { key: 'category', label: activeCategory.name },
    filters.size && { key: 'size', label: `Size ${filters.size}` },
    filters.color && { key: 'color', label: filters.color },
    !curated && activeSection && { key: 'tag', label: activeSection[1] },
    filters.maxPrice && { key: 'maxPrice', label: `Up to ${formatPrice(Number(filters.maxPrice))}` },
  ].filter(Boolean)

  return (
    <div className="wrap shop-page">
      <p className="crumb">
        <Link to="/">Home</Link> / {title}
      </p>
      <h1 className="storefront-title shop-title">
        {filters.q ? `Results for “${filters.q}”` : title}
      </h1>

      <div className="shop-layout">
        <div className="shop-toolbar">
          <div className="shop-toolbar-start">
            <FilterToggle open={filtersOpen} onToggle={() => setFiltersOpen((v) => !v)} />
            <p className="shop-count">
              {filtered.length} product{filtered.length === 1 ? '' : 's'}
            </p>
          </div>
          <SortSelect value={sort} curated={curated} onChange={(nextSort) => updateParams({ ...filters, sort: nextSort })} />

          {activeChips.length > 0 && (
            <div className="shop-active-filters">
              {activeChips.map(({ key, label }) => (
                <button key={key} type="button" className="shop-active-chip" onClick={() => removeFilter(key)}>
                  {label} <X size={13} aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>

        <FilterPanel
          categories={categories}
          filters={filters}
          curated={curated}
          colors={colors}
          bounds={priceBounds}
          onToggle={filtersOpen ? () => setFiltersOpen(false) : undefined}
          onChange={(nextFilters) => updateParams({ ...nextFilters, sort, q: filters.q })}
          onClear={() => updateParams({ q: filters.q })}
          resultCount={filtered.length}
        />

        <div className="shop-listing">
          <ProductGrid products={items} filtered={hasFilters || Boolean(filters.q)} />

          {totalPages > 1 && (
            <nav className="pagination" aria-label="Pagination">
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-current={page === i + 1 ? 'page' : undefined}
                  onClick={() => updateParams({ ...filters, sort, page: String(i + 1) })}
                >
                  {i + 1}
                </button>
              ))}
            </nav>
          )}
        </div>
      </div>
    </div>
  )
}
