import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import TopBar from './TopBar'
import Header from './Header'
import MobileMenu from './MobileMenu'
import Footer from './Footer'
import FloatingActions from './FloatingActions'
import Toast from '../shared/Toast'
import { useCartStore } from '../../store/cartStore'
import { useAuthStore } from '../../store/authStore'
import { useWishlistStore } from '../../store/wishlistStore'
import { useRecentlyViewedStore } from '../../store/recentlyViewedStore'
import { useHideOnScroll } from '../../lib/useHideOnScroll'

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const cartCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.qty, 0))
  const phone = useAuthStore((s) => s.phone)
  const headerHidden = useHideOnScroll()

  // Restore the customer session (if any) once, on first mount, via
  // GET /api/auth/customer/me — the cookie is the real session, this just
  // refreshes the UI's cached profile.
  useEffect(() => {
    useAuthStore.getState().init()
  }, [])

  // Wishlist/Recently Viewed require login — load them once the phone is
  // known, clear them back out on logout so a shared device never shows the
  // previous customer's data.
  useEffect(() => {
    if (phone) {
      useWishlistStore.getState().load()
      useRecentlyViewedStore.getState().load()
    } else {
      useWishlistStore.getState().clear()
      useRecentlyViewedStore.getState().clear()
    }
  }, [phone])

  useEffect(() => {
    setMenuOpen(false)
    if (location.hash) {
      requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView())
    } else {
      window.scrollTo(0, 0)
    }
  }, [location.pathname, location.search, location.hash])

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="site-header">
        <TopBar />
        <Header cartCount={cartCount} onMenuClick={() => setMenuOpen(true)} navHidden={headerHidden} />
      </div>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <FloatingActions />
      <Toast />
    </>
  )
}
