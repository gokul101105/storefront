import ProductAccordion from '../product/ProductAccordion'

export default function ArtworkGuidelines() {
  return (
    <ProductAccordion title="Artwork guidelines">
      <ul className="guideline-list">
        <li>Use clear, high-resolution artwork.</li>
        <li>PNG with a transparent background is recommended when appropriate.</li>
        <li>Avoid blurry or pixelated images.</li>
        <li>Ensure artwork has sufficient contrast against the garment colour.</li>
        <li>Upload separate files for front and back designs.</li>
        <li>Files must be PNG or JPG, up to 5 MB each.</li>
        <li>Submit artwork that you own or have permission to use.</li>
      </ul>
    </ProductAccordion>
  )
}
