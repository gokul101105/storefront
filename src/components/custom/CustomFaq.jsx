import ProductAccordion from '../product/ProductAccordion'

export default function CustomFaq() {
  return (
    <section className="wrap section">
      <h2 className="section-title">GOOD TO KNOW.</h2>
      <div className="pdp-accordion-group">
        <ProductAccordion title="What artwork formats can I upload?">
          <p>PNG or JPG files, up to 5 MB each, for the front and back separately.</p>
        </ProductAccordion>
        <ProductAccordion title="Can I customize both sides of a T-shirt?">
          <p>Yes — upload a separate design for the front and the back, or just one side if that's all you need.</p>
        </ProductAccordion>
        <ProductAccordion title="Can I choose different colours and sizes?">
          <p>Yes — pick your preferred garment, colour and size before submitting your design.</p>
        </ProductAccordion>
        <ProductAccordion title="How can I provide special print placement instructions?">
          <p>Use the Design Instructions field in the form to tell us exactly how you'd like your artwork positioned or printed.</p>
        </ProductAccordion>
        <ProductAccordion title="What happens after I submit my design?">
          <p>Your custom T-shirt uses the default price shown on the product page. After you submit your design, we will review the details and confirm the production timeline.</p>
        </ProductAccordion>
      </div>
    </section>
  )
}
