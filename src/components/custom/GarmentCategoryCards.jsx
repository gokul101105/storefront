import ImageWithFallback from '../shared/ImageWithFallback'

export default function GarmentCategoryCards({ categories, value, onChange }) {
  return (
    <div className="garment-cards" role="group" aria-label="Garment category">
      {categories.map((c) => (
        <button
          key={c.slug}
          type="button"
          className="garment-card"
          aria-pressed={value === c.slug}
          onClick={() => onChange(c.slug)}
        >
          <span className="garment-card-thumb">
            <ImageWithFallback src={c.imageUrl} alt="" width={120} height={120} />
          </span>
          <span className="garment-card-name">{c.name}</span>
        </button>
      ))}
    </div>
  )
}
