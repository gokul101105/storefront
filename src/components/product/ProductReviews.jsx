import SectionHeader from '../shared/SectionHeader'
import EmptyState from '../shared/EmptyState'

// No reviews/ratings API exists in this project yet (confirmed: no such
// field anywhere in the backend Product record). This stub is the obvious
// place to wire one in later — today it always resolves empty so the UI
// never shows fabricated reviews or ratings.
function getProductReviews() {
  return []
}

export default function ProductReviews({ product }) {
  const reviews = getProductReviews(product.id)

  return (
    <section id="reviews" className="wrap section">
      <SectionHeader title="Customer reviews" />
      {reviews.length === 0 ? (
        <EmptyState title="No reviews yet" text="Be the first to review this product." />
      ) : null}
    </section>
  )
}
