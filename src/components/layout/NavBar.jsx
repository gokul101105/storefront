import { useLayoutEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useMenuLinks } from '../../lib/useMenuLinks'

export default function NavBar({ className = 'desktop-nav header-nav', onNavigate }) {
  const location = useLocation()
  const links = useMenuLinks()
  const current = location.pathname + location.search
  const navRef = useRef(null)

  // Keeps --nav-height equal to this row's own rendered height (0 once
  // `.desktop-nav` goes display:none on mobile) so #main's top spacer never
  // drifts from a hard-coded guess. Measured on resize only — never on
  // scroll — so the reserved space stays constant while scrolling.
  useLayoutEffect(() => {
    const el = navRef.current
    if (!el) return
    const update = () => {
      document.documentElement.style.setProperty('--nav-height', `${el.offsetHeight}px`)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <nav ref={navRef} className={className} aria-label="Main navigation">
      {links.map(({ _id, label, link }) => (
        <Link key={_id} to={link} onClick={onNavigate} className={current === link ? 'active' : ''}>
          {label}
        </Link>
      ))}
    </nav>
  )
}
