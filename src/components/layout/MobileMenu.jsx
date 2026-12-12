import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import { useMenuLinks } from '../../lib/useMenuLinks'
import { useAuthStore } from '../../store/authStore'

export default function MobileMenu({ open, onClose }) {
  const ref = useRef(null)
  const links = useMenuLinks()
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn)

  useEffect(() => {
    if (!open) return
    const el = ref.current
    el.showModal()
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = original
    }
  }, [open])

  if (!open) return null

  return (
    <dialog
      ref={ref}
      className="drawer"
      aria-modal="true"
      aria-labelledby="menu-title"
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="dialog-head">
        <h2 id="menu-title">Menu</h2>
        <button className="icon" type="button" autoFocus aria-label="Close" onClick={onClose}>
          <X aria-hidden="true" />
        </button>
      </div>
      <nav className="menu-links">
        {links.map(({ _id, label, link }) => (
          <Link key={_id} to={link} onClick={onClose}>
            {label}
          </Link>
        ))}
        <Link to="/categories" onClick={onClose}>
          All Categories
        </Link>
        <Link to="/collections" onClick={onClose}>
          All Collections
        </Link>
        <Link to="/track-order" onClick={onClose}>
          Track Order
        </Link>
        <Link to={isLoggedIn ? '/account' : '/login'} onClick={onClose}>
          Account
        </Link>
      </nav>
    </dialog>
  )
}
