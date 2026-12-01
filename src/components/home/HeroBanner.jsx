import { Link } from 'react-router-dom'
import Eyebrow from '../shared/Eyebrow'

export default function HeroBanner({ banner }) {
  if (!banner) return null
  // The display title breaks before its last word, as in the design.
  const words = banner.title.split(' ')
  const lastWord = words.length > 1 ? words[words.length - 1] : ''
  const firstLine = words.length > 1 ? words.slice(0, -1).join(' ') : banner.title

  return (
    <section className="hero">
      <picture>
        {banner.imageUrlMobile && <source media="(max-width:650px)" srcSet={banner.imageUrlMobile} />}
        <img
          src={banner.imageUrl}
          alt={banner.title}
          fetchPriority="high"
          decoding="async"
          width="1600"
          height="800"
        />
      </picture>
      <div className="hero-inner">
        <div className="hero-copy">
          <Eyebrow text={banner.eyebrow} />
          <h1>
            {firstLine}
            <br />
            <em>{lastWord}</em>
          </h1>
          <p>{banner.text}</p>
          <div className="hero-buttons">
            <Link className="button white" to={banner.link}>
              Shop Now
            </Link>
            <Link className="button outline-light" to="/collections">
              Explore Collection
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
