import { Link } from 'react-router-dom'
import { AtSign, MessageCircle } from 'lucide-react'
import Wordmark from '../shared/Wordmark'
import { getNavLinks } from '../../lib/navLinks'

const COPYRIGHT_YEAR = new Date().getFullYear()

const policies = [
  ['Shipping Policy', 'shipping'],
  ['Return and Refund Policy', 'returns'],
  ['Privacy Policy', 'privacy'],
  ['Terms and Conditions', 'terms'],
]

export default function Footer() {
  const shopLinks = getNavLinks().slice(1)

  return (
    <footer>
      <div className="footer-grid">
        <div>
          <Wordmark />
          <p>
            Printed tees and everyday streetwear.
            <br />
            Made for your individual style.
          </p>
          <Link to="/pages/about">About Us</Link>
        </div>
        <div>
          <h3>Shop</h3>
          {shopLinks.map(([name, url]) => (
            <Link key={url} to={url}>
              {name}
            </Link>
          ))}
          <Link to="/collections">Collections</Link>
        </div>
        <div>
          <h3>Customer support</h3>
          <Link to="/contact">Contact Us</Link>
          <Link to="/pages/faq">FAQ</Link>
          {policies.map(([name, slug]) => (
            <Link key={slug} to={`/pages/${slug}`}>
              {name}
            </Link>
          ))}
        </div>
        <div>
          <h3>Social</h3>
          <span>
            <AtSign size={16} aria-hidden="true" /> Instagram
          </span>
          <span>
            <MessageCircle size={16} aria-hidden="true" /> WhatsApp
          </span>
        </div>
      </div>
      <div className="copyright">© {COPYRIGHT_YEAR} The Dripp Store</div>
    </footer>
  )
}
