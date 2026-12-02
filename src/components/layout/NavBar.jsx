import { Link, useLocation } from 'react-router-dom'
import { useMenuLinks } from '../../lib/useMenuLinks'

export default function NavBar({ className = 'desktop-nav header-nav', onNavigate }) {
  const location = useLocation()
  const links = useMenuLinks()
  const current = location.pathname + location.search

  return (
    <nav className={className} aria-label="Main navigation">
      {links.map(({ _id, label, link }) => (
        <Link key={_id} to={link} onClick={onNavigate} className={current === link ? 'active' : ''}>
          {label}
        </Link>
      ))}
    </nav>
  )
}
