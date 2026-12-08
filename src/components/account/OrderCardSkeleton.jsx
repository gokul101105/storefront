export default function OrderCardSkeleton({ count = 3 }) {
  return (
    <div className="order-list" role="status" aria-label="Loading orders" aria-busy="true">
      {Array.from({ length: count }, (_, index) => (
        <article className="order-card" key={index}>
          <div className="order-card-head">
            <div>
              <div className="skeleton-line short" />
              <div className="skeleton-line short" />
            </div>
            <div className="skeleton-block order-card-skeleton-badge" />
          </div>
          <div className="order-card-items">
            <div className="order-card-item">
              <div className="skeleton-block order-card-item-image" />
              <div className="order-card-item-info">
                <div className="skeleton-line" />
                <div className="skeleton-line short" />
              </div>
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}
