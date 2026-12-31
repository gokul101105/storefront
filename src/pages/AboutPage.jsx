import { Link } from 'react-router-dom'
import { ArrowRight, Heart, Shirt, Sparkles } from 'lucide-react'
import { useSeo } from '../lib/useSeo'

const values = [
  { icon: Shirt, title: 'Made to be worn', text: 'Every piece is selected for everyday comfort, easy styling and a confident fit.' },
  { icon: Sparkles, title: 'Prints with personality', text: 'Our designs are created for people who want their clothes to feel as individual as they are.' },
  { icon: Heart, title: 'Created with care', text: 'From browsing to delivery, we keep the experience simple, thoughtful and personal.' },
]

export default function AboutPage() {
  useSeo({
    title: 'About Us',
    description: 'Discover the story behind The Dripp Store — printed tees and everyday streetwear made for individual style.',
    path: '/pages/about',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'About Us', path: '/pages/about' }],
  })

  return (
    <main className="about-page">
      <section className="about-intro inner">
        <p className="crumb"><Link to="/">Home</Link> / About Us</p>
        <div className="about-intro-grid">
          <div><p className="about-eyebrow">Our story</p><h1>WEAR YOUR<br />OWN VIBE.</h1></div>
          <p className="about-lede">The Dripp Store is an independent streetwear label built around expressive prints, comfortable fits and the freedom to make everyday style your own.</p>
        </div>
      </section>

      <section className="about-statement">
        <div className="inner about-statement-inner">
          <p className="about-eyebrow">The Dripp Store</p>
          <h2>Clothes for the way<br />you show up.</h2>
          <p>We make pieces that feel easy to reach for and impossible to mistake for anyone else&apos;s. Whether you are choosing a ready-to-wear design or creating a custom T-shirt, your style stays at the centre of it all.</p>
        </div>
      </section>

      <section className="inner about-values">
        <div className="about-section-heading"><p className="about-eyebrow">What matters to us</p><h2>BUILT FOR<br />INDIVIDUAL STYLE.</h2></div>
        <div className="about-value-grid">
          {values.map(({ icon: Icon, title, text }) => <article className="about-value-card" key={title}><Icon size={25} strokeWidth={1.6} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></article>)}
        </div>
      </section>

      <section className="about-cta inner">
        <div><p className="about-eyebrow">Find your next favourite</p><h2>READY TO<br />MAKE IT YOURS?</h2></div>
        <Link className="button dark" to="/shop">Shop the collection <ArrowRight size={17} aria-hidden="true" /></Link>
      </section>
    </main>
  )
}
