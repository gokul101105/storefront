import { Link } from 'react-router-dom'
import Eyebrow from '../shared/Eyebrow'
import Button from '../shared/Button'
import ImageWithFallback from '../shared/ImageWithFallback'

export default function FeaturedCollection({ banner }) {
  if (!banner) return null

  return (
    <section className="grid md:grid-cols-2">
      <ImageWithFallback
        src={banner.imageUrl}
        alt={banner.title}
        ratio="square"
        objectPosition="center 40%"
        className="aspect-square md:aspect-auto md:h-full"
      />
      <div className="bg-panel flex items-center px-8 py-16">
        <div>
          <Eyebrow text={banner.eyebrow} className="mb-3" />
          <h2 className="font-display italic uppercase text-4xl md:text-6xl font-extrabold mb-4">
            {banner.title}
          </h2>
          <p className="text-muted mb-6 max-w-sm">{banner.text}</p>
          <Link to={banner.link}>
            <Button variant="primary">View Collection</Button>
          </Link>
        </div>
      </div>
    </section>
  )
}
