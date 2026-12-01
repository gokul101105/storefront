import { Link } from 'react-router-dom'

export default function CustomDesignBanner({ banner }) {
  if (!banner) return null

  return (
    <section className="custom-banner wrap">
      <div>
        <h2>{banner.title}</h2>
        <p>{banner.text}</p>
      </div>
      <Link className="button white" to={banner.link}>
        Customize Now
      </Link>
    </section>
  )
}
