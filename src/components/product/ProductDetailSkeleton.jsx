// Mirrors ProductDetail's real markup/classes section-by-section (gallery,
// info column, detail accordions, feature strip, reviews header, related
// products, faqs) so nothing shifts once the real content swaps in — only
// the content inside each shape changes, never the shape itself.

function AccordionGroupSkeleton({ rows }) {
  return (
    <div className="pdp-accordion-group">
      {Array.from({ length: rows }, (_, i) => (
        <div className="pdp-accordion" key={i}>
          <div className="skeleton-line short" style={{ width: '38%' }} />
        </div>
      ))}
    </div>
  )
}

export default function ProductDetailSkeleton() {
  return (
    <div role="status" aria-label="Loading product" aria-busy="true">
      <div className="wrap inner product-detail-top">
        <div className="skeleton-line short" style={{ width: '220px', marginBottom: '18px' }} />

        <div className="detail-grid">
          <div>
            <div className="gallery-main">
              <div className="skeleton-block main-photo" />
            </div>
            <div className="thumbs">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="skeleton-block" style={{ width: '65px', aspectRatio: '4 / 5' }} />
              ))}
            </div>
          </div>

          <div className="detail-copy">
            <div className="product-name-row">
              <div className="skeleton-line" style={{ width: '70%', height: '2.6rem', margin: '12px 0 16px' }} />
              <div className="product-name-actions">
                <div className="skeleton-block" style={{ width: '38px', height: '38px' }} />
                <div className="skeleton-block" style={{ width: '38px', height: '38px' }} />
              </div>
            </div>

            <div className="skeleton-line short" style={{ height: '0.95rem' }} />

            <div className="price">
              <div className="skeleton-line" style={{ width: '110px', height: '1.5rem', margin: '14px 0 2px' }} />
            </div>
            <div className="skeleton-line short" style={{ width: '130px', height: '0.78rem', margin: '2px 0 14px' }} />

            <div className="skeleton-line" />
            <div className="skeleton-line short" style={{ marginBottom: '20px' }} />

            <div>
              <div className="skeleton-line short" style={{ width: '70px', height: '0.78rem', marginTop: '26px', marginBottom: '17px' }} />
              <div className="color-thumbs">
                {Array.from({ length: 4 }, (_, i) => (
                  <div key={i} className="skeleton-block" style={{ width: '84px', height: '104px' }} />
                ))}
              </div>
            </div>

            <div>
              <div className="skeleton-line short" style={{ width: '50px', height: '0.78rem', marginTop: '26px', marginBottom: '17px' }} />
              <div className="choices">
                {Array.from({ length: 4 }, (_, i) => (
                  <div key={i} className="skeleton-block" style={{ width: '50px', height: '50px' }} />
                ))}
              </div>
            </div>

            <div className="skeleton-line short" style={{ width: '90px', height: '1em', marginTop: '14px' }} />

            <div className="buy-actions">
              <div className="skeleton-block" style={{ width: '120px', height: '39px' }} />
            </div>
            <div className="buy-actions buy-now-row">
              <div className="skeleton-block" style={{ flex: '1 1 50%', height: '46px' }} />
              <div className="skeleton-block" style={{ flex: '1 1 50%', height: '46px' }} />
            </div>

            <ul className="trust-row">
              {Array.from({ length: 3 }, (_, i) => (
                <li key={i}>
                  <div className="skeleton-line short" style={{ width: '110px' }} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <section className="wrap section">
        <AccordionGroupSkeleton rows={4} />
      </section>

      <div className="benefits wrap">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i}>
            <div className="skeleton-block" style={{ width: '26px', height: '26px', marginBottom: '6px' }} />
            <div className="skeleton-line short" />
            <div className="skeleton-line short" style={{ width: '60%' }} />
          </div>
        ))}
      </div>

      <section className="wrap section">
        <div className="section-head">
          <div className="skeleton-line" style={{ width: '220px', height: '1.5em' }} />
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <div className="skeleton-line" style={{ width: '200px', height: '1.5em' }} />
        </div>
        <div className="product-grid">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="skeleton-block" style={{ aspectRatio: '480 / 600' }} />
          ))}
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <div className="skeleton-line" style={{ width: '260px', height: '1.5em' }} />
        </div>
        <AccordionGroupSkeleton rows={4} />
      </section>
    </div>
  )
}
