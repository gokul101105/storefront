import { Link } from 'react-router-dom'

export default function SectionHeader({ title, linkText, linkTo }) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      {linkText && linkTo && (
        <Link className="text-link" to={linkTo}>
          {linkText}
        </Link>
      )}
    </div>
  )
}
