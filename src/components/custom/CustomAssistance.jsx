import { Link } from 'react-router-dom'

export default function CustomAssistance() {
  return (
    <section className="wrap section custom-assistance">
      <h2>NEED HELP WITH YOUR DESIGN?</h2>
      <p>Have questions about artwork, garment selection or customization? Get in touch with us.</p>
      <Link className="button secondary" to="/contact">
        Contact Us
      </Link>
    </section>
  )
}
