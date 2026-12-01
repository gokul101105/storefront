import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { X } from 'lucide-react'
import { getCategories } from '../../services/categoryService'

export default function MobileMenu({ open, onClose }) {
  const location = useLocation()
  const categories = getCategories()

  useEffect(() => {
    onClose()
  }, [location.pathname])

  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  if (!open) return null

  const links = [
    { to: '/', label: 'Home' },
    { to: '/shop', label: 'Shop All' },
    ...categories.map((c) => ({ to: `/shop?category=${c.slug}`, label: c.name })),
    { to: '/custom', label: 'Custom T-shirts' },
    { to: '/categories', label: 'All Categories' },
    { to: '/collections', label: 'All Collections' },
  ]

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div className="absolute inset-0 bg-ink/60" onClick={onClose} />
      <div className="absolute left-0 top-0 h-full w-72 bg-white p-6 overflow-y-auto">
        <button aria-label="Close menu" onClick={onClose} className="mb-6">
          <X size={24} strokeWidth={1.5} />
        </button>
        <nav className="flex flex-col gap-4">
          {links.map((link) => (
            <Link key={link.label} to={link.to} className="text-sm font-bold uppercase">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  )
}
