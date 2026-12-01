import { Link } from 'react-router-dom'
import ImageWithFallback from '../shared/ImageWithFallback'

export default function CustomDesignBanner({ banner }) {
  if (!banner) return null

  return (
    <section className="custom-banner wrap" aria-labelledby="custom-banner-title">
      <ImageWithFallback
        className="custom-banner-art"
        src={banner.imageUrl}
        alt={banner.imageAlt}
        width={1683}
        height={934}
      />
      <div className="custom-banner-copy">
        <h2 id="custom-banner-title">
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
