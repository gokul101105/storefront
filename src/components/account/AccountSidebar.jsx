import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LifeBuoy, LogOut, MapPin, Package, Settings, User } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

const NAV_ITEMS = [
  { label: 'My Profile', to: '/account', icon: User },
  { label: 'Saved Addresses', to: '/account#addresses', icon: MapPin },
  { label: 'My Orders', to: '/account/orders', icon: Package },
  { label: 'Account Settings', to: '/account/settings', icon: Settings },
  { label: 'Help & Support', to: '/contact', icon: LifeBuoy },
]

export default function AccountSidebar() {
  const location = useLocation()
  const navigate = useNavigate()
  const logout = useAuthStore((s) => s.logout)

  async function handleSignOut() {
    await logout()
    navigate('/')
  }

  return (
    <nav className="account-sidebar" aria-label="Account">
      {NAV_ITEMS.map(({ label, to, icon: Icon }) => {
        const active = location.pathname === to.split('#')[0]
        return (
          <Link
            key={label}
            to={to}
            className={`account-sidebar-link${active ? ' active' : ''}`}
            aria-current={active ? 'page' : undefined}
          >
            <Icon size={17} aria-hidden="true" />
            {label}
          </Link>
        )
      })}
      <button type="button" className="account-sidebar-link account-sidebar-signout" onClick={handleSignOut}>
        <LogOut size={17} aria-hidden="true" />
        Sign out
      </button>
    </nav>
  )
}
