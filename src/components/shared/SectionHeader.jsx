import { Link } from 'react-router-dom'

export default function SectionHeader({ title, linkText, linkTo }) {
  return (
    <div className="flex items-end justify-between mb-6">
      <h2 className="font-display uppercase text-3xl md:text-5xl font-extrabold">{title}</h2>
      {linkText && linkTo && (
        <Link to={linkTo} className="text-sm font-bold underline">
          {linkText}
        </Link>
      )}
    </div>
  )
}
