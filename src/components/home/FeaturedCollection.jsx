import { Link } from 'react-router-dom'
import Eyebrow from '../shared/Eyebrow'
import ImageWithFallback from '../shared/ImageWithFallback'

export default function FeaturedCollection({ banner }) {
  if (!banner) return null

  return (
    <section className="featured wrap">
      <ImageWithFallback src={banner.imageUrl} alt={banner.title} width="800" height="520" />
      <div>
        <Eyebrow text={banner.eyebrow} dark />
        <h2>{banner.title}</h2>
        <p>{banner.text}</p>
        <Link className="button" to={banner.link}>
          View Collection
        </Link>
      </div>
    </section>
  )
}
