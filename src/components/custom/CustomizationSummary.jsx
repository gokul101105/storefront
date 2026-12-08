export default function CustomizationSummary({ categoryName, color, size, qty, sides, placement }) {
  const rows = [
    ['Garment', categoryName],
    ['Colour', color],
    ['Size', size],
    ['Quantity', qty],
    ...sides.map((s) => [
      s.label,
      s.files.length ? `${s.files.length} image${s.files.length > 1 ? 's' : ''}` : 'Not uploaded',
    ]),
  ]
  if (placement.trim()) rows.push(['Instructions', placement])

  return (
    <div className="custom-summary">
      <h3>Your selections</h3>
      <dl>
        {rows.map(([label, value]) => (
          <div className="custom-summary-row" key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="custom-summary-price">Final pricing will be confirmed after reviewing your design.</p>
    </div>
  )
}
