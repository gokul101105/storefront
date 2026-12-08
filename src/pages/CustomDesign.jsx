import { Link } from 'react-router-dom'
import CustomDesignForm from '../components/forms/CustomDesignForm'
import ProcessSection from '../components/custom/ProcessSection'
import CustomFaq from '../components/custom/CustomFaq'
import CustomAssistance from '../components/custom/CustomAssistance'
import Eyebrow from '../components/shared/Eyebrow'

const INFO_STRIP = ['Front and back customization', 'Your choice of colour and size', 'Personalized artwork']

export default function CustomDesign() {
  return (
    <div className="customize-page">
      <div className="wrap">
        <p className="crumb">
          <Link to="/">Home</Link> / Custom T-shirts
        </p>

        <header className="custom-header">
          <Eyebrow text="CUSTOM DESIGN STUDIO" dark />
          <h1 className="storefront-title">
            YOUR DESIGN.
            <br />
            YOUR STYLE.
          </h1>
          <p className="custom-header-sub">
            Turn your ideas into something you can wear. Upload your artwork, choose your garment and make it yours.
          </p>
        </header>

        <ul className="custom-info-strip">
          {INFO_STRIP.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <CustomDesignForm />
      </div>

      <ProcessSection />
      <CustomFaq />
      <CustomAssistance />
    </div>
  )
}
