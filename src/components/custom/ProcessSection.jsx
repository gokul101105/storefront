import Eyebrow from '../shared/Eyebrow'
import ImageWithFallback from '../shared/ImageWithFallback'

const STEPS = [
  {
    step: '01',
    image: '/images/process/01-artwork.jpg',
    title: 'Your Artwork',
    text: 'Send us your artwork and customization preferences.',
  },
  {
    step: '02',
    image: '/images/process/02-garment-prep.jpg',
    title: 'Garment Preparation',
    text: 'Your selected garment is prepared for customization.',
  },
  {
    step: '03',
    image: '/images/process/03-printing.jpg',
    title: 'The Printing Process',
    text: 'Your design is brought to life on your selected garment.',
  },
  {
    step: '04',
    image: '/images/process/04-quality-check.jpg',
    title: 'Quality Check & Packing',
    text: 'Your finished piece is checked and prepared for delivery.',
  },
]

export default function ProcessSection() {
  return (
    <section className="wrap section process-section">
      <Eyebrow text="THE PROCESS" dark />
      <h2 className="process-heading">FROM DESIGN TO DOORSTEP.</h2>
      <p className="process-sub">See how your idea becomes a custom piece made for you.</p>

      <div className="process-grid">
        {STEPS.map((s) => (
          <article className="process-card" key={s.step}>
            <div className="process-card-image">
              <ImageWithFallback src={s.image} alt="" width={480} height={360} />
            </div>
            <span className="process-card-step">{s.step}</span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
