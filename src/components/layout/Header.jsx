import { Link } from 'react-router-dom'
import { User, ShoppingBag, Menu } from 'lucide-react'
import SearchBar from './SearchBar'

export default function Header({ cartCount, onMenuClick }) {
  return (
    <header className="w-full flex items-center gap-4 px-6 py-4">
      <button className="md:hidden" aria-label="Open menu" onClick={onMenuClick}>
        <Menu size={24} strokeWidth={1.5} />
      </button>

      <Link to="/" className="font-display uppercase text-4xl font-extrabold shrink-0">
        The Dripp Store
      </Link>

      <SearchBar className="flex-1 hidden md:flex max-w-md mx-auto" />

      <div className="flex items-center gap-4 shrink-0">
        <Link to="/account" aria-label="Account">
          <User size={22} strokeWidth={1.5} />
        </Link>
        <Link to="/cart" aria-label="Cart" className="relative">
          <ShoppingBag size={22} strokeWidth={1.5} />
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-ink text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
              {cartCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  )
}
