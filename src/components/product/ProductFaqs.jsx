import { Link } from 'react-router-dom'
import SectionHeader from '../shared/SectionHeader'
import ProductAccordion from './ProductAccordion'
import { describeFit } from '../../lib/productCopy'

export default function ProductFaqs({ product }) {
  return (
    <section className="wrap section">
      <SectionHeader title="Frequently asked questions" />
      <div className="pdp-accordion-group">
        <ProductAccordion title="Does this fit true to size?">
          <p>{describeFit(product.category)}</p>
        </ProductAccordion>
        <ProductAccordion title="What are the shipping charges?">
          <p>Free delivery on orders over ₹999 after discount. Standard delivery is ₹79 otherwise.</p>
        </ProductAccordion>
        <ProductAccordion title="What is the return policy?">
          <p>Easy returns within 7 days of delivery.</p>
        </ProductAccordion>
        <ProductAccordion title="Can I check fabric or print care instructions for this product?">
          <p>
            Care instructions aren't listed for every product yet — check the product packaging, or{' '}
            <Link to="/contact">contact us</Link> for guidance.
          </p>
        </ProductAccordion>
      </div>
    </section>
  )
}
