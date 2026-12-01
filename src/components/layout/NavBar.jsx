import { Link, useLocation } from 'react-router-dom'
import { getCategories } from '../../services/categoryService'

export default function NavBar() {
  const location = useLocation()
  const firstFour = getCategories().slice(0, 4)
  const params = new URLSearchParams(location.search)

  const links = [
    { to: '/', label: 'Home', active: location.pathname === '/' },
    { to: '/shop', label: 'Shop All', active: location.pathname === '/shop' && !params.get('category') },
    ...firstFour.map((c) => ({
      to: `/shop?category=${c.slug}`,
      label: c.name,
      active: location.pathname === '/shop' && params.get('category') === c.slug,
    })),
    { to: '/custom', label: 'Custom T-shirts', active: location.pathname === '/custom' },
  ]

  return (
    <nav className="content-width hidden md:flex items-center gap-6 px-4 py-3 border-t border-border">
      {links.map((link) => (
        <Link
          key={link.label}
          to={link.to}
          className={`text-sm font-bold uppercase ${link.active ? 'underline' : ''}`}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  )
}
