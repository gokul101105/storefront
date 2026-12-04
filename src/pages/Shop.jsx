import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import FilterPanel, { FilterToggle } from '../components/listing/FilterPanel'
import SortSelect from '../components/listing/SortSelect'
import ProductGrid from '../components/listing/ProductGrid'
import { getCategories } from '../services/categoryService'
import {
  getProducts,
  getProductsByIds,
  getSelectedProductIds,
  filterProducts,
  sortProducts,
  paginateProducts,
  SHOP_SECTION_TAGS,
} from '../services/productService'

const PER_PAGE = 12

export default function Shop({ sectionTitle }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const allProducts = getProducts()
  const colors = useMemo(() => [...new Set(allProducts.map((p) => p.color))].sort(), [allProducts])
  const productIds = getSelectedProductIds(searchParams)
  const curated = productIds.length > 0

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
  const activeCategory = getCategories().find((c) => c.slug === filters.category)
  const activeSection = SHOP_SECTION_TAGS.find(([tag]) => tag === filters.tag)
  const title = sectionTitle ?? activeSection?.[1] ?? activeCategory?.name ?? 'Shop All'
  const hasFilters = curated || Object.entries(filters).some(([key, value]) => key !== 'q' && value)

  const catalogue = curated ? getProductsByIds(productIds) : allProducts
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
        </div>

        <FilterPanel
          filters={filters}
          curated={curated}
          colors={colors}
          open={filtersOpen}
          onToggle={filtersOpen ? () => setFiltersOpen(false) : undefined}
          onChange={(nextFilters) => updateParams({ ...nextFilters, sort, q: filters.q })}
          onClear={() => updateParams({ q: filters.q })}
        />

        <div className="shop-listing">
          <ProductGrid products={items} filtered={hasFilters || Boolean(filters.q)} hidePhoto />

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
