import { Link } from 'react-router-dom'
import Button from '../shared/Button'

export default function CustomDesignBanner({ banner }) {
  if (!banner) return null

  return (
    <section className="bg-dark-band text-white px-4 py-16">
      <div className="content-width flex flex-col md:flex-row items-center justify-between gap-6">
        <h2 className="font-display uppercase text-3xl md:text-5xl font-extrabold">{banner.title}</h2>
        <Link to={banner.link}>
          <Button variant="light">Customize Now</Button>
        </Link>
      </div>
    </section>
  )
}
