import { Link, NavLink } from 'react-router-dom'
import { UserRound, ShoppingBag, Menu } from 'lucide-react'
import SearchBar from './SearchBar'
import NavBar from './NavBar'
import Wordmark from '../shared/Wordmark'
import { useAuthStore } from '../../store/authStore'

export default function Header({ cartCount = 0, onMenuClick }) {
  // Fails closed: without a session the account icon points at sign-in.
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn)
  const accountPath = isLoggedIn ? '/account' : '/login'

  return (
    <header>
      <div className="header-inner">
        <button className="icon mobile-menu" type="button" aria-label="Open navigation" onClick={onMenuClick}>
          <Menu aria-hidden="true" />
        </button>
        <Link to="/" aria-label="The Dripp Store home">
          <Wordmark />
        </Link>
        <SearchBar id="header-search" label="Search products" />
        <div className="actions">
          <NavLink className="icon account" aria-label="Account" to={accountPath}>
            <UserRound aria-hidden="true" />
          </NavLink>
          <Link to="/cart" className="bag icon" aria-label={`Shopping bag, ${cartCount} items`}>
            <ShoppingBag aria-hidden="true" />
            <b aria-hidden="true">{cartCount}</b>
          </Link>
        </div>
      </div>
      <NavBar />
      {/* Mobile keeps the search inline beneath the brand row. */}
      <div className="header-search-row">
        <SearchBar id="header-search-mobile" label="Search products" />
      </div>
    </header>
  )
}
