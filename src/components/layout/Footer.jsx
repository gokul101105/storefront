import { Link } from 'react-router-dom'
import { AtSign, MessageCircle } from 'lucide-react'
import Wordmark from '../shared/Wordmark'
import { useMenuLinks } from '../../lib/useMenuLinks'
import { useHomeBrandClick } from '../../lib/useHomeBrandClick'
import { supportConfig, whatsappLink } from '../../config/support'
import { useStoreSettings } from '../../lib/useStoreSettings'

const COPYRIGHT_YEAR = new Date().getFullYear()

const policies = [
  ['Shipping Policy', '/shipping-policy'],
  ['Return and Refund Policy', '/return-and-refund-policy'],
  ['Privacy Policy', '/privacy-policy'],
  ['Terms and Conditions', '/terms-and-conditions'],
]

export default function Footer() {
  const shopLinks = useMenuLinks().slice(1)
  const waLink = whatsappLink()
  const onBrandClick = useHomeBrandClick()
  const storeSettings = useStoreSettings()

  return (
    <footer>
      <div className="footer-grid">
        <div>
          <Link to="/" aria-label="The Dripp Store home" className="footer-brand" onClick={onBrandClick}>
            <Wordmark />
          </Link>
          <p>
            {storeSettings.storeName || 'The Dripp Store'} — printed tees and everyday streetwear.
            <br />
            Made for your individual style.
          </p>
          <Link to="/pages/about">About Us</Link>
        </div>
        <div>
          <h3>Shop</h3>
          {shopLinks.map(({ _id, label, link }) => (
            <Link key={_id} to={link}>
              {label}
            </Link>
          ))}
          <Link to="/collections">Collections</Link>
        </div>
        <div>
          <h3>Customer support</h3>
          <Link to="/contact-us">Contact Us</Link>
          <Link to="/track-order">Track Order</Link>
          <Link to="/faq">FAQ</Link>
          {policies.map(([name, path]) => (
            <Link key={path} to={path}>
              {name}
            </Link>
          ))}
        </div>
        <div>
          <h3>Social</h3>
          {supportConfig.instagramUrl ? (
            <a href={supportConfig.instagramUrl} target="_blank" rel="noreferrer">
              <AtSign size={16} aria-hidden="true" /> Instagram
            </a>
          ) : (
            <span>
              <AtSign size={16} aria-hidden="true" /> Instagram
            </span>
          )}
          {waLink ? (
            <a href={waLink} target="_blank" rel="noreferrer">
              <MessageCircle size={16} aria-hidden="true" /> WhatsApp
            </a>
          ) : (
            <span>
              <MessageCircle size={16} aria-hidden="true" /> WhatsApp
            </span>
          )}
        </div>
      </div>
      <div className="copyright">© {COPYRIGHT_YEAR} {storeSettings.storeName || 'The Dripp Store'}</div>
    </footer>
  )
}
