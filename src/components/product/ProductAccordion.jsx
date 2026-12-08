// Wraps the same native <details>/<summary> pattern already used by the
// existing "Delivery and returns" block — keyboard-accessible and stateless
// by default — and adds a plus/minus affordance via pure CSS on [open].
export default function ProductAccordion({ title, children }) {
  return (
    <details className="pdp-accordion">
      <summary>
        {title}
        <span className="pdp-accordion-icon" aria-hidden="true" />
      </summary>
      <div className="pdp-accordion-body">{children}</div>
    </details>
  )
}
