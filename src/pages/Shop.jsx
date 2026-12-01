import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import FilterPanel from '../components/listing/FilterPanel'
import SortSelect from '../components/listing/SortSelect'
import ProductGrid from '../components/listing/ProductGrid'
import {
  getProducts,
  filterProducts,
  sortProducts,
  paginateProducts,
} from '../services/productService'

const PER_PAGE = 12

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const allProducts = getProducts()
  const colors = useMemo(() => [...new Set(allProducts.map((p) => p.color))], [allProducts])

  const filters = {
    category: searchParams.get('category') || undefined,
    size: searchParams.get('size') || undefined,
    color: searchParams.get('color') || undefined,
    minPrice: searchParams.get('minPrice') || undefined,
    maxPrice: searchParams.get('maxPrice') || undefined,
    tag: searchParams.get('tag') || undefined,
    q: searchParams.get('q') || undefined,
  }
  const sort = searchParams.get('sort') || 'newest'
  const page = Number(searchParams.get('page') || 1)

  const filtered = filterProducts(allProducts, filters)
  const sorted = sortProducts(filtered, sort)
  const { items, totalPages } = paginateProducts(sorted, page, PER_PAGE)

  function updateParams(next) {
    const params = new URLSearchParams()
    Object.entries(next).forEach(([key, value]) => {
      if (value) params.set(key, value)
    })
    setSearchParams(params)
  }

  function handleFilterChange(nextFilters) {
    updateParams({ ...nextFilters, sort, q: filters.q })
  }

  function handleClear() {
    updateParams({ q: filters.q })
  }

  function handleSortChange(nextSort) {
    updateParams({ ...filters, sort: nextSort })
  }

  function goToPage(nextPage) {
    updateParams({ ...filters, sort, page: String(nextPage) })
  }

  return (
    <div className="content-width px-4 py-10 flex gap-8">
      <FilterPanel filters={filters} onChange={handleFilterChange} onClear={handleClear} colors={colors} />

      <div className="flex-1">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-muted">{filtered.length} products</p>
          <SortSelect value={sort} onChange={handleSortChange} />
        </div>

        <ProductGrid products={items} />

        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => goToPage(i + 1)}
                className={`w-9 h-9 text-sm border border-border ${page === i + 1 ? 'bg-ink text-white' : ''}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
