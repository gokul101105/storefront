import { Link, NavLink } from 'react-router-dom'
import { UserRound, ShoppingBag, Heart, Menu } from 'lucide-react'
import SearchBar from './SearchBar'
import NavBar from './NavBar'
import Wordmark from '../shared/Wordmark'
import brandMark from '../../assets/drippstore_secondary_logo_transparent.png'
import { useAuthStore } from '../../store/authStore'
import { useWishlistStore } from '../../store/wishlistStore'
import { useHomeBrandClick } from '../../lib/useHomeBrandClick'

export default function Header({ cartCount = 0, onMenuClick, navHidden = false }) {
  // Fails closed: without a session the account/wishlist icons point at sign-in.
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn)
  const accountPath = isLoggedIn ? '/account' : '/login'
  const wishlistPath = isLoggedIn ? '/wishlist' : '/login'
  const wishlistCount = useWishlistStore((s) => s.productIds.length)
  const onBrandClick = useHomeBrandClick()

  return (
    <header>
      <div className="header-inner">
        <div className="header-left">
          <button className="icon mobile-menu" type="button" aria-label="Open navigation" onClick={onMenuClick}>
            <Menu aria-hidden="true" />
          </button>
          <Link to="/" aria-label="The Dripp Store home" onClick={onBrandClick}>
            <img className="header-logo" src={brandMark} alt="" />
          </Link>
        </div>
        <Link to="/" aria-label="The Dripp Store home" className="header-brand" onClick={onBrandClick}>
          <Wordmark />
        </Link>
        <div className="actions">
          <SearchBar id="header-search" label="Search products" />
          <NavLink className="icon account" aria-label="Account" to={accountPath}>
            <UserRound aria-hidden="true" />
          </NavLink>
          <NavLink to={wishlistPath} className="bag icon wishlist" aria-label={`Wishlist, ${wishlistCount} items`}>
            <Heart aria-hidden="true" />
            {wishlistCount > 0 && <b aria-hidden="true">{wishlistCount}</b>}
          </NavLink>
          <Link to="/cart" className="bag icon cart-link" aria-label={`Shopping bag, ${cartCount} items`}>
            <ShoppingBag aria-hidden="true" />
            <span className="cart-label">Cart</span>
            <b aria-hidden="true">{cartCount}</b>
          </Link>
        </div>
      </div>
      <NavBar className={`desktop-nav header-nav${navHidden ? ' is-hidden' : ''}`} />
    </header>
  )
}
