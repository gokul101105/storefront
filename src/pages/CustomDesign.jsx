import { Link } from 'react-router-dom'
import CustomDesignForm from '../components/forms/CustomDesignForm'
import HowItWorks from '../components/forms/HowItWorks'

export default function CustomDesign() {
  return (
    <div className="wrap customize-page">
      <p className="crumb">
        <Link to="/">Home</Link> / Custom T-shirts
      </p>
      <h1 className="storefront-title">Your design. Your style.</h1>
      <p>Upload your artwork, pick a size and colour, and we will come back with pricing.</p>
      <CustomDesignForm />
      <HowItWorks />
    </div>
  )
}
