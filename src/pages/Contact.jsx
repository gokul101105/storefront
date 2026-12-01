import { Link } from 'react-router-dom'
import ContactForm from '../components/forms/ContactForm'

export default function Contact() {
  return (
    <div className="narrow inner">
      <p className="crumb">
        <Link to="/">Home</Link> / Contact
      </p>
      <h1>Contact us</h1>
      <p>Questions about an order, a size or a print? Send us a message and we will reply.</p>
      <ContactForm />
    </div>
  )
}
