import ProductAccordion from './ProductAccordion'
import { describeFit } from '../../lib/productCopy'

export default function ProductDetailsAccordions({ product, onOpenSizeChart }) {
  return (
    <section className="wrap section">
      <div className="pdp-accordion-group">
        <ProductAccordion title="Product details">
          <p>{product.description || 'No additional details added for this product yet.'}</p>
        </ProductAccordion>
        <ProductAccordion title="Fabric and material">
          <p>Fabric details haven't been added for this product yet.</p>
        </ProductAccordion>
        <ProductAccordion title="Fit and sizing">
          <p>{describeFit(product.category)}</p>
          <button type="button" className="text-link" onClick={onOpenSizeChart}>
            Size chart
          </button>
        </ProductAccordion>
        <ProductAccordion title="Delivery and returns">
          <p>Free delivery on orders over ₹999 after discount. Easy returns within 7 days of delivery.</p>
        </ProductAccordion>
      </div>
    </section>
  )
}
