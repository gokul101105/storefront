import { useState } from 'react'
import { Link } from 'react-router-dom'
import Eyebrow from '../shared/Eyebrow'
import Button from '../shared/Button'

export default function HeroBanner({ banner }) {
  const [failed, setFailed] = useState(false)
  if (!banner) return null

  return (
    <section className="relative aspect-[16/6] max-[650px]:aspect-[0.77] bg-backdrop overflow-hidden">
      {!failed && (
        <picture>
          {banner.imageUrlMobile && <source media="(max-width: 650px)" srcSet={banner.imageUrlMobile} />}
          <img
            src={banner.imageUrl}
            alt={banner.title}
            onError={() => setFailed(true)}
            className="absolute inset-0 w-full h-full object-cover grayscale object-[center_46%] max-[650px]:object-[58%_center]"
          />
        </picture>
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/30 to-transparent flex items-center">
        <div className="content-width px-4 w-full">
          <div className="max-w-xl text-white">
            <Eyebrow text={banner.eyebrow} className="mb-3" />
            <h1 className="font-display italic uppercase text-5xl md:text-8xl font-extrabold leading-none mb-4">
              {banner.title}
            </h1>
            <p className="mb-6 max-w-sm">{banner.text}</p>
            <div className="flex gap-4">
              <Link to={banner.link}>
                <Button variant="light">Shop Now</Button>
              </Link>
              <Link to="/collections">
                <Button variant="outline">Explore Collection</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
