import { Link } from 'react-router-dom'
import Eyebrow from '../shared/Eyebrow'
import ImageWithFallback from '../shared/ImageWithFallback'

export default function FeaturedCollection({ banner }) {
  if (!banner) return null

  return (
    <section className="featured wrap" aria-labelledby="featured-collection-title">
      <div className="featured-art">
        <ImageWithFallback src={banner.imageUrl} alt={banner.imageAlt} width={1600} height={800} />
      </div>
      <div className="featured-copy">
        <Eyebrow text={banner.eyebrow} dark />
        <h2 id="featured-collection-title">
          {banner.title}{' '}
          <span>{banner.titleAccent}</span>
        </h2>
        <p>{banner.text}</p>
        <Link className="button" to={banner.link}>
          {banner.linkText}
        </Link>
      </div>
    </section>
  )
}
