const OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
]

export default function SortSelect({ value, onChange, curated = false }) {
  return (
    <div className="shop-sort">
      <label htmlFor="shop-sort">Sort</label>
      <select id="shop-sort" value={value} onChange={(e) => onChange(e.target.value)}>
        {curated && <option value="selected">Section order</option>}
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}
