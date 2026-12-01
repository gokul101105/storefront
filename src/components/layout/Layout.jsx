import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import TopBar from './TopBar'
import Header from './Header'
import NavBar from './NavBar'
import MobileMenu from './MobileMenu'
import Footer from './Footer'
import Toast from '../shared/Toast'
import { useCartStore } from '../../store/cartStore'

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const cartCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.qty, 0))

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar />
      <Header cartCount={cartCount} onMenuClick={() => setMenuOpen(true)} />
      <NavBar />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Toast />
    </div>
  )
}
