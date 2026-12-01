import { Link, useLocation } from 'react-router-dom'
import { getNavLinks } from '../../lib/navLinks'

export default function NavBar({ className = 'desktop-nav header-nav', onNavigate }) {
  const location = useLocation()
  const links = getNavLinks()
  const current = location.pathname + location.search

  return (
    <nav className={className} aria-label="Main navigation">
      {links.map(([name, url]) => (
        <Link key={url} to={url} onClick={onNavigate} className={current === url ? 'active' : ''}>
          {name}
        </Link>
      ))}
    </nav>
  )
}
